import type { Confidence } from "../../shared/contracts";
import { confidenceDescriptions, confidenceLabels } from "./labels";
import "./ui.css";

export default function ConfidenceBadge({ level }: { level: Confidence }) {
  return (
    <span className={`conf-badge conf-${level}`} title={confidenceDescriptions[level]} data-testid="confidence-badge">
      <span className="conf-dot" aria-hidden="true" />
      {confidenceLabels[level]}
    </span>
  );
}
