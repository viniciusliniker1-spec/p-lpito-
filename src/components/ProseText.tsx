import "./ui.css";

export default function ProseText({ text, className = "" }: { text: string; className?: string }) {
  const paras = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  if (!paras.length) return null;
  return (
    <div className={`prose ${className}`}>
      {paras.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

/** Texto bíblico com números de versículo ("16 Porque Deus..."), uma linha por versículo. */
export function PassageText({ text }: { text: string }) {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  return (
    <div className="prose passage" lang="pt-BR">
      {lines.map((l, i) => {
        const m = /^(\d+)\s+(.*)$/s.exec(l);
        return (
          <p key={i}>
            {m ? (
              <>
                <sup className="vnum">{m[1]}</sup> {m[2]}
              </>
            ) : (
              l
            )}
          </p>
        );
      })}
    </div>
  );
}
