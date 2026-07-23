import type {
  ReaderEvidence,
  RetestAttempt,
  RetestResult,
  RevisionArea,
} from "@/src/game/types";
const REFLECTION_LABELS = {
  words: {
    changed: "the words",
    because: "did not know what to do",
    after: "more readers chose the safe action",
  },
  example: {
    changed: "the example",
    because: "thought it worked only in one story",
    after: "readers understood the new example",
  },
  layout: {
    changed: "the layout",
    because: "could not find the safe step",
    after: "readers found the safe step",
  },
} as const;

export function isRetestImproved({
  evidence,
  wasCorrect,
  confidence,
  reason,
  area,
}: {
  evidence: ReaderEvidence;
  wasCorrect: boolean;
  confidence: RetestAttempt["confidence"];
  reason: string;
  area: RevisionArea;
}) {
  if (!evidence || evidence.primaryProblem === "worked" || !wasCorrect) {
    return false;
  }
  if (confidence === "unsure") return false;
  if (area === "words") return reason === "clear-action";
  if (area === "example") return reason === "new-example";
  if (area === "layout") return reason === "found-step";
  return false;
}

export function getComparisonCopy(
  area: RevisionArea,
  result: RetestResult,
) {
  if (!result?.improved) {
    return result?.wasCorrect
      ? "The reader was still unsure."
      : "The safe action was still missed.";
  }
  if (area === "words") return "Readers now knew what to do.";
  if (area === "example") return "Readers understood the new example.";
  return "More readers found the safe step.";
}

export function calculateFinalTier({
  improved,
  retestAttempts,
  diagnosisAttempts,
  hintUse,
}: {
  improved: boolean;
  retestAttempts: number;
  diagnosisAttempts: number;
  hintUse: number;
}) {
  if (
    improved &&
    retestAttempts === 1 &&
    diagnosisAttempts <= 2 &&
    hintUse === 0
  ) {
    return "Lead Editors";
  }
  if (improved) return "Staff Writers";
  return "Cub Reporters";
}

export function getProblemLabel(area: RevisionArea) {
  if (area === "words") return "Words";
  if (area === "example") return "Example";
  if (area === "layout") return "Layout";
  return "Reader clue";
}

export function buildReflectionSentence(
  changed: RevisionArea,
  because: RevisionArea,
  after: RevisionArea,
) {
  const changedLabel = changed ? REFLECTION_LABELS[changed].changed : "";
  const becauseLabel = because ? REFLECTION_LABELS[because].because : "";
  const afterLabel = after ? REFLECTION_LABELS[after].after : "";
  if (!changedLabel || !becauseLabel || !afterLabel) return "";
  return `We changed ${changedLabel} because readers ${becauseLabel}. After our change, ${afterLabel}.`;
}
