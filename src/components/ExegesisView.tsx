import type { ExegesisResponse } from "../../shared/contracts";
import CulturalNoteCard from "./CulturalNoteCard";
import { BulletList, CrossRefList, DoctrineList, InterpretationList } from "./Lists";
import OriginalTermCard from "./OriginalTermCard";
import ProseText from "./ProseText";
import Section from "./Section";
import "./ui.css";

export default function ExegesisView({ data }: { data: ExegesisResponse }) {
  const lc = data.literaryContext;
  return (
    <div className="exegesis-view">
      <Section title="Resumo do texto" id="ex-resumo" eyebrow={data.reference}>
        <ProseText text={data.passageSummary} />
      </Section>

      <Section title="Ideia exegética" id="ex-ideia">
        <div className="idea-grid">
          <div>
            <span className="term-label">Sujeito: de que o autor fala?</span>
            <p>{data.exegeticalIdea.subject}</p>
          </div>
          <div>
            <span className="term-label">Complemento: o que ele diz sobre isso?</span>
            <p>{data.exegeticalIdea.complement}</p>
          </div>
        </div>
      </Section>

      <Section title="Contexto literário" id="ex-contexto" collapsible>
        {lc.genre && (
          <p>
            <span className="term-label">Gênero</span> {lc.genre}
          </p>
        )}
        {lc.bookPurpose && (
          <p>
            <span className="term-label">Propósito do livro</span> {lc.bookPurpose}
          </p>
        )}
        {lc.immediateContext && (
          <p>
            <span className="term-label">Contexto imediato</span> {lc.immediateContext}
          </p>
        )}
        {lc.structure.length > 0 && (
          <ol className="structure-list">
            {lc.structure.map((s, i) => (
              <li key={i}>
                <strong>{s.range}</strong> {s.label}
              </li>
            ))}
          </ol>
        )}
      </Section>

      {data.originalLanguage.length > 0 && (
        <Section title="Termos no original" id="ex-termos" collapsible>
          <div className="cstack">
            {data.originalLanguage.map((t, i) => (
              <OriginalTermCard key={i} term={t} />
            ))}
          </div>
        </Section>
      )}

      {data.observations.length > 0 && (
        <Section title="Observações do texto" id="ex-obs" collapsible>
          <ul className="observation-list">
            {data.observations.map((o, i) => (
              <li key={i}>
                <strong>{o.verse}</strong> {o.observation}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {data.historicalCultural.length > 0 && (
        <Section title="Costumes e contexto histórico" id="ex-costumes" collapsible>
          <div className="cstack">
            {data.historicalCultural.map((n, i) => (
              <CulturalNoteCard key={i} note={n} />
            ))}
          </div>
        </Section>
      )}

      {data.intertextuality.length > 0 && (
        <Section title="Intertextualidade" id="ex-inter" collapsible>
          <CrossRefList items={data.intertextuality} />
        </Section>
      )}

      {data.interpretationHistory.length > 0 && (
        <Section title="História da interpretação" id="ex-hist" collapsible>
          <InterpretationList items={data.interpretationHistory} />
        </Section>
      )}

      <Section title="Leitura wesleyana" id="ex-wesley" collapsible>
        <ProseText text={data.wesleyanReading.summary} />
        <DoctrineList items={data.wesleyanReading.doctrines} />
        {data.wesleyanReading.cautions.length > 0 && (
          <div className="callout caution">
            <span className="term-label">Cautelas</span>
            <BulletList items={data.wesleyanReading.cautions} />
          </div>
        )}
      </Section>

      {data.pitfalls.length > 0 && (
        <Section title="Armadilhas a evitar" id="ex-armadilhas" collapsible>
          <BulletList items={data.pitfalls} />
        </Section>
      )}

      {data.uncertainties.length > 0 && (
        <Section title="Incertezas" id="ex-incertezas" collapsible>
          <p className="muted">O que é debatido ou não se sabe com segurança.</p>
          <BulletList items={data.uncertainties} />
        </Section>
      )}
    </div>
  );
}
