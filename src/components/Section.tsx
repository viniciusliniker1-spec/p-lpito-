import { useId, useState, type ReactNode } from "react";
import "./ui.css";

interface Props {
  title: string;
  id?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  eyebrow?: string;
  className?: string;
  children: ReactNode;
}

export default function Section({ title, id, collapsible = false, defaultOpen = true, eyebrow, className = "", children }: Props) {
  const autoId = useId();
  const sid = id ?? autoId;
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section id={id} className={`c-section ${className}`} aria-labelledby={`${sid}-h`}>
      <h2 id={`${sid}-h`} className="c-section-title">
        {collapsible ? (
          <button type="button" className="c-section-toggle" aria-expanded={open} aria-controls={`${sid}-body`} onClick={() => setOpen(!open)}>
            <span>
              {eyebrow && <span className="ceyebrow">{eyebrow}</span>}
              {title}
            </span>
            <svg className={`chev ${open ? "open" : ""}`} width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : (
          <>
            {eyebrow && <span className="ceyebrow">{eyebrow}</span>}
            {title}
          </>
        )}
      </h2>
      <div id={`${sid}-body`} className="c-section-body" hidden={collapsible && !open} data-print-open="true">
        {children}
      </div>
    </section>
  );
}
