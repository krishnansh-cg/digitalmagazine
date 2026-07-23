import type { Danger } from "@/src/data/missionData";
import type {
  LayoutConsequence,
  ReaderEase,
  ReaderEvidence,
  ReaderEvidenceCard,
  ReaderProblem,
} from "@/src/game/types";

export type ReaderEvidenceInput = {
  danger: Danger;
  storyChoiceId: string;
  safeActionChoiceId: string;
  layoutConsequence: LayoutConsequence;
  readerResponse: string;
  readerEase: ReaderEase;
  readerReason: string;
  seconds?: number;
};

const READER_AVATARS = ["🧒🏾", "👧🏻", "🧑🏽"];

export function getPrimaryReaderProblem(
  input: ReaderEvidenceInput,
): ReaderProblem {
  const safeAction = input.danger.safeActions.find(
    (choice) => choice.id === input.safeActionChoiceId,
  );
  const story = input.danger.scenarios.find(
    (choice) => choice.id === input.storyChoiceId,
  );
  const response = input.danger.readerChoices.find(
    (choice) => choice.id === input.readerResponse,
  );

  if (safeAction?.vague) return "words-problem";
  if (
    input.layoutConsequence === "small" ||
    input.layoutConsequence === "scroll"
  ) {
    return "layout-problem";
  }
  if (story?.overlySpecific) return "example-problem";
  if (input.readerReason === "words-unclear") return "words-problem";
  if (input.readerReason === "example-different") return "example-problem";
  if (input.readerReason === "hard-find") return "layout-problem";
  if (!response?.correct) {
    return input.readerEase === "confusing"
      ? "words-problem"
      : "example-problem";
  }
  if (input.readerEase === "confusing") return "words-problem";
  if (input.readerEase === "unsure") return "example-problem";
  return "worked";
}

export function buildReaderEvidence(
  input: ReaderEvidenceInput,
): Exclude<ReaderEvidence, null> {
  const selected =
    input.danger.readerChoices.find(
      (choice) => choice.id === input.readerResponse,
    ) ?? input.danger.readerChoices[0];
  const correct =
    input.danger.readerChoices.find((choice) => choice.correct) ??
    input.danger.readerChoices[0];
  const alternate =
    input.danger.readerChoices.find((choice) => !choice.correct) ??
    input.danger.readerChoices[0];
  const wasCorrect = Boolean(selected.correct);
  const primaryProblem = getPrimaryReaderProblem(input);
  const strongestCardIndex = getStrongestEvidenceIndex(primaryProblem);
  const firstStatus: ReaderEvidenceCard["status"] = wasCorrect
    ? input.readerEase === "yes"
      ? "Got it"
      : "Almost"
    : input.readerEase === "unsure"
      ? "Missed it"
      : "Almost";
  const cards = buildEvidenceCards(
    primaryProblem,
    selected.label,
    correct.label,
    alternate.label,
    firstStatus,
  );

  return {
    choiceLabel: selected.label,
    wasCorrect,
    seconds: input.seconds ?? 1,
    missedArea:
      primaryProblem === "layout-problem"
        ? input.layoutConsequence === "scroll"
          ? "Safe step was lower down"
          : "Safe step looked small"
        : primaryProblem === "words-problem"
          ? "Safe step words"
          : primaryProblem === "example-problem"
            ? "New example"
            : "Nothing",
    layoutConsequence: input.layoutConsequence,
    ease: input.readerEase,
    reason: input.readerReason,
    primaryProblem,
    strongestCardIndex,
    cards,
  };
}

export function getStrongestEvidenceIndex(problem: ReaderProblem) {
  if (problem === "example-problem") return 0;
  if (problem === "words-problem" || problem === "layout-problem") return 2;
  return 0;
}

export function isDiagnosisSupported(
  evidence: Exclude<ReaderEvidence, null>,
  diagnosis: string,
  evidenceCardIndex: number | null,
) {
  return (
    evidence.primaryProblem !== "worked" &&
    diagnosis === evidence.primaryProblem &&
    evidenceCardIndex === evidence.strongestCardIndex
  );
}

function buildEvidenceCards(
  problem: ReaderProblem,
  selected: string,
  correct: string,
  alternate: string,
  firstStatus: ReaderEvidenceCard["status"],
): ReaderEvidenceCard[] {
  if (problem === "worked") {
    return [
      card(0, selected, "Got it", "Safe step was easy to use."),
      card(1, correct, "Got it", "Words told us what to do."),
      card(2, correct, "Got it", "The page helped."),
    ];
  }

  if (problem === "words-problem") {
    return [
      card(0, selected, firstStatus, "The next step was not clear."),
      card(1, correct, "Almost", "Words needed a clear action."),
      card(2, alternate, "Missed it", "The words felt too general."),
    ];
  }

  if (problem === "example-problem") {
    return [
      card(0, selected, firstStatus, "The new example felt different."),
      card(1, correct, "Almost", "We had to make a new link."),
      card(2, alternate, "Missed it", "The story clue did not match."),
    ];
  }

  return [
    card(0, selected, firstStatus, "The safe step was hard to find."),
    card(1, correct, "Almost", "We saw the story first."),
    card(2, alternate, "Missed it", "The safe step was not in view."),
  ];
}

function card(
  avatarIndex: number,
  choiceLabel: string,
  status: ReaderEvidenceCard["status"],
  reason: string,
): ReaderEvidenceCard {
  return {
    avatar: READER_AVATARS[avatarIndex],
    choiceLabel,
    status,
    reason,
  };
}
