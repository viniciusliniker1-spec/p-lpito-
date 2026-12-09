import { Link } from "react-router-dom";
import type { StudyResponse } from "../../../shared/contracts";
import CulturalNoteCard from "../../components/CulturalNoteCard";
import { BulletList, CrossRefList, DoctrineList, InterpretationList, SourceList } from "../../components/Lists";
import OriginalTermCard from "../../components/OriginalTermCard";
import ProseText from "../../components/ProseText";
import Section from "../../components/Section";
import "../sermon/sermon.css";
import "./study.css";

export function sermonLink(reference: string, title: string): string {
  const q = new URLSearchParams({ passagem: reference, tema: title });
  return `/pregacao/nova?${q.toString()}`;
}

export default function StudyView({ study: s }: { study: StudyResponse }) {
  return (
    <article className="study-view">
      <header className="study-head">
        <p className="ceyebrow">Estudo de versículo</p>
        <h1>{s.reference}</h1>
      </header>

      <Section title="Resumo" id="st-resumo">
        <ProseText text={s.summary} />
      </Section>

      {s.wordStudy.length > 0 && (
        <Section title="Palavra por palavra" id="st-palavras">
          <div className="cstack">
            {s.wordStudy.map((t, i) => (
              <OriginalTermCard key={i} term={t} />
            ))}
          </div>
        </Section>
      )}

      {s.grammarSyntax.length > 0 && (
        <Section title="Gramática e sintaxe" id="st-gramatica" collapsible>
          <BulletList items={s.grammarSyntax} />
        </Section>
      )}

      {s.literaryContext && (
        <Section title="Contexto literário" id="st-contexto" collapsible>
          <ProseText text={s.literaryContext} />
        </Section>
      )}

      {s.historicalCultural.length > 0 && (
        <Section title="Costumes e contexto histórico" id="st-costumes" collapsible>
          <div className="cstack">
            {s.historicalCultural.map((n, i) => (
              <CulturalNoteCard key={i} note={n} />
            ))}
          </div>
        </Section>
      )}

      {s.crossReferences.length > 0 && (
        <Section title="Referências cruzadas" id="st-refs" collapsible>
          <CrossRefList items={s.crossReferences} />
        </Section>
      )}

      {s.interpretations.length > 0 && (
        <Section title="História da interpretação" id="st-hist" collapsible>
          <InterpretationList items={s.interpretations} />
        </Section>
      )}

      <Section title="Perspectiva wesleyana" id="st-wesley" collapsible>
        <ProseText text={s.wesleyanPerspective.summary} />
        <DoctrineList items={s.wesleyanPerspective.doctrines} />
      </Section>

      {s.theologicalThemes.length > 0 && (
        <Section title="Temas teológicos" id="st-temas">
          <ul className="theme-tags">
            {s.theologicalThemes.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </Section>
      )}

      {(s.application.personal.length > 0 || s.application.church.length > 0) && (
        <Section title="Aplicação" id="st-aplicacao">
          {s.application.personal.length > 0 && (
            <>
              <h3 className="sub">Pessoal</h3>
              <BulletList items={s.application.personal} />
            </>
          )}
          {s.application.church.length > 0 && (
            <>
              <h3 className="sub">Para a igreja</h3>
              <BulletList items={s.application.church} />
            </>
          )}
        </Section>
      )}

      {s.discussionQuestions.length > 0 && (
        <Section title="Perguntas para discussão" id="st-perguntas">
          <ol className="bullets numbered">
            {s.discussionQuestions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </Section>
      )}

      {s.sermonSeeds.length > 0 && (
        <Section title="Sementes de pregação" id="st-sementes">
          <div className="cstack">
            {s.sermonSeeds.map((seed, i) => (
              <article className="note-card seed-card" key={i}>
                <h4>{seed.title}</h4>
                <p>{seed.bigIdea}</p>
                <Link className="cbtn cbtn-ghost no-print" to={sermonLink(s.reference, seed.title)}>
                  Gerar pregação
                </Link>
              </article>
            ))}
          </div>
        </Section>
      )}

      {s.uncertainties.length > 0 && (
        <Section title="Incertezas" id="st-incertezas" collapsible>
          <BulletList items={s.uncertainties} />
        </Section>
      )}

      {s.sources.length > 0 && (
        <Section title="Fontes" id="st-fontes" collapsible>
          <SourceList items={s.sources} />
        </Section>
      )}
    </article>
  );
}
