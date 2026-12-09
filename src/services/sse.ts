/** Parser de Server-Sent Events sobre um ReadableStream de bytes. */
export interface SseMessage {
  event: string;
  data: string;
}

export async function* parseSse(
  stream: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): AsyncGenerator<SseMessage> {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let event = "message";
  let dataLines: string[] = [];

  const flush = (): SseMessage | null => {
    if (dataLines.length === 0) {
      event = "message";
      return null;
    }
    const message = { event, data: dataLines.join("\n") };
    event = "message";
    dataLines = [];
    return message;
  };

  const handleLine = (line: string): SseMessage | null => {
    if (line === "") return flush();
    if (line.startsWith(":")) return null; // comentário / keep-alive
    const idx = line.indexOf(":");
    const field = idx === -1 ? line : line.slice(0, idx);
    let value = idx === -1 ? "" : line.slice(idx + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") event = value || "message";
    else if (field === "data") dataLines.push(value);
    return null;
  };

  try {
    for (;;) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let match: RegExpExecArray | null;
      const lineEnd = /\r\n|\n|\r/;
      while ((match = lineEnd.exec(buffer))) {
        // "\r" no final do buffer pode ser início de "\r\n": espere mais dados.
        if (match[0] === "\r" && match.index === buffer.length - 1) break;
        const line = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        const message = handleLine(line);
        if (message) yield message;
      }
    }
    buffer += decoder.decode();
    if (buffer) {
      const message = handleLine(buffer.replace(/\r$/, ""));
      if (message) yield message;
    }
    const last = flush();
    if (last) yield last;
  } finally {
    reader.releaseLock();
  }
}
