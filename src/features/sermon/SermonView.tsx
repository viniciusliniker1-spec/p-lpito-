import { useEffect, useState } from "react";
import type { SermonResponse } from "../../../shared/contracts";
import { BulletList, DoctrineList, RefChips, SourceList } from "../../components/Lists";
import ProseText, { PassageText } from "../../components/ProseText";
import Section from "../../components/Section";
import { getPassageText } from "../../services/bible";
import { safeParse } from "../../components/PassageInput";
import "./sermon.css";

interface Props {
  sermon: SermonResponse;
  /** texto bíblico já carregado (salvo com o pedido); se vazio, tenta carregar */
  passageText?: string;
}

export default function SermonView({ sermon: s, passageText = "" }: Props) {
  const [text, setText] = useState(passageText);
  useEffect(() => {
    setText(passageText);
    if (passageText) return;
    const ref = safeParse(s.reference);
    if (!ref) return;
    const ctrl = new AbortController();
    getPassageText(ref, ctrl.signal).then(setText).catch(() => {});
    return () => ctrl.abort();
  }, [passageText, s.reference]);

  return (
    <article className="sermon-view">
      <header className="sermon-head">
        <p className="ceyebrow">
          {s.reference}
          {s.estimatedMinutes > 0 && ` · cerca de ${Math.round(s.estimatedMinutes)} min`}
        </p>
        <h1>{s.title}</h1>
        {s.subtitle && <p className="sermon-subtitle">{s.subtitle}</p>}
        {s.bigIdea && (
          <figure className="big-idea">
            <figcaption>Ideia central</figcaption>
            <blockquote>{s.bigIdea}</blockquote>
          </figure>
        )}
        <dl className="sermon-meta">
          {s.proposition && (
            <div>
              <dt>Proposição</dt>
              <dd>{s.proposition}</dd>
            </div>
          )}
          {s.purpose && (
            <div>
              <dt>Propósito</dt>
              <dd>{s.purpose}</dd>
            </div>
          )}
        </dl>
      </header>

      <Section title="Introdução" id="sm-intro">
        <ProseText text={[s.introduction.hook, s.introduction.context, s.introduction.transitionToText].filter(Boolean).join("\n\n")} />
      </Section>

      <Section title="Leitura do texto" id="sm-leitura" collapsible defaultOpen={false}>
        {s.readingNote && <p className="reading-note">{s.readingNote}</p>}
        {text ? <PassageText text={text} /> : <p className="muted small">O texto bíblico aparece aqui quando estiver disponível.</p>}
      </Section>

      {s.points.map((p, i) => (
        <Section key={i} title={p.heading} id={`sm-ponto-${i + 1}`} eyebrow={`Ponto ${i + 1}${p.verses ? ` · ${p.verses}` : ""}`} className="sermon-point">
          <ProseText text={p.explanation} />
          {p.originalInsight && (
            <aside className="box box-original">
              <h3>Do original</h3>
              <p>{p.originalInsight}</p>
            </aside>
          )}
          {p.culturalInsight && (
            <aside className="box box-culture">
              <h3>Contexto e costumes</h3>
              <p>{p.culturalInsight}</p>
            </aside>
          )}
          {p.illustration && (
            <aside className="box box-illustration">
              <h3>Ilustração</h3>
              <p>{p.illustration}</p>
            </aside>
          )}
          {p.applications.length > 0 && (
            <div className="applications">
              <h3>Aplicação</h3>
              <BulletList items={p.applications} />
            </div>
          )}
          {p.crossReferences.length > 0 && (
            <div className="xrefs no-print-links">
              <h3>Referências cruzadas</h3>
              <RefChips refs={p.crossReferences} />
            </div>
          )}
          {p.transition && <p className="transition">{p.transition}</p>}
        </Section>
      ))}

      <Section title="Conclusão" id="sm-conclusao">
        <ProseText text={s.conclusion.summary} />
        {s.conclusion.appeal && (
          <aside className="box box-appeal">
            <h3>Apelo</h3>
            <p>{s.conclusion.appeal}</p>
          </aside>
        )}
        {s.conclusion.closingPrayer && (
          <div className="prayer">
            <h3>Oração final</h3>
            <p>{s.conclusion.closingPrayer}</p>
          </div>
        )}
      </Section>

      {s.doctrinalNotes.length > 0 && (
        <Section title="Notas doutrinárias" id="sm-doutrina">
          <DoctrineList items={s.doctrinalNotes} />
        </Section>
      )}
      {s.discussionQuestions.length > 0 && (
        <Section title="Perguntas para células" id="sm-perguntas">
          <ol className="bullets numbered">
            {s.discussionQuestions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </Section>
      )}
      {s.sources.length > 0 && (
        <Section title="Fontes para aprofundar" id="sm-fontes">
          <SourceList items={s.sources} />
        </Section>
      )}
    </article>
  );
}
