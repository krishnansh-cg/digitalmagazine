import type { Danger } from "@/src/data/missionData";
import type {
  LayoutConsequence,
  ReaderEase,
  ReaderEvidence,
  ReaderEvidenceCard,
  ReaderProblem,
} from "@/src/game/types";

export type ReaderEvidenceMemberInput = {
  name: string;
  avatar: string;
  avatarType: "cartoon" | "selfie" | "";
  readerResponse: string;
  readerEase: ReaderEase;
  readerReason: string;
  seconds: number;
};

export type ReaderEvidenceInput = {
  danger: Danger;
  storyChoiceId: string;
  safeActionChoiceId: string;
  layoutConsequence: LayoutConsequence;
  members: ReaderEvidenceMemberInput[];
};

type ProblemInput = {
  danger: Danger;
  storyChoiceId: string;
  safeActionChoiceId: string;
  layoutConsequence: LayoutConsequence;
  readerResponse: string;
  readerEase: ReaderEase;
  readerReason: string;
};

export function getPrimaryReaderProblem(input: ProblemInput): ReaderProblem {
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

const PROBLEM_PRIORITY: ReaderProblem[] = [
  "words-problem",
  "example-problem",
  "layout-problem",
  "worked",
];

function pickPrimaryProblem(problems: ReaderProblem[]): ReaderProblem {
  const counts = new Map<ReaderProblem, number>();
  for (const problem of problems) {
    counts.set(problem, (counts.get(problem) ?? 0) + 1);
  }
  let best = PROBLEM_PRIORITY[PROBLEM_PRIORITY.length - 1];
  let bestCount = -1;
  for (const problem of PROBLEM_PRIORITY) {
    const count = counts.get(problem) ?? 0;
    if (count > bestCount) {
      bestCount = count;
      best = problem;
    }
  }
  return best;
}

const READER_REASON_DISPLAY: Record<string, string> = {
  "easy-find": "Found the safe step easily.",
  "words-unclear": "The next step was not clear.",
  "example-different": "The new example felt different.",
  "hard-find": "The safe step was hard to find.",
};

function getReaderReasonDisplay(reasonId: string): string {
  if (reasonId.startsWith("own:")) {
    return reasonId.slice("own:".length).trim() || "Their own reason.";
  }
  return READER_REASON_DISPLAY[reasonId] ?? "No reason given.";
}

function buildMemberCard(
  member: ReaderEvidenceMemberInput,
  danger: Danger,
): ReaderEvidenceCard {
  const choice =
    danger.readerChoices.find((item) => item.id === member.readerResponse) ??
    danger.readerChoices[0];
  const wasCorrect = Boolean(choice.correct);
  const status: ReaderEvidenceCard["status"] = wasCorrect
    ? member.readerEase === "yes"
      ? "Got it"
      : "Almost"
    : member.readerEase === "unsure"
      ? "Missed it"
      : "Almost";
  return {
    avatar: member.avatar,
    avatarType: member.avatarType,
    name: member.name,
    choiceLabel: choice.label,
    status,
    reason: getReaderReasonDisplay(member.readerReason),
  };
}

export function getStrongestEvidenceIndex(cards: ReaderEvidenceCard[]): number {
  const missedIndex = cards.findIndex((card) => card.status === "Missed it");
  if (missedIndex !== -1) return missedIndex;
  const almostIndex = cards.findIndex((card) => card.status === "Almost");
  return almostIndex !== -1 ? almostIndex : 0;
}

export function buildReaderEvidence(
  input: ReaderEvidenceInput,
): Exclude<ReaderEvidence, null> {
  const problems = input.members.map((member) =>
    getPrimaryReaderProblem({
      danger: input.danger,
      storyChoiceId: input.storyChoiceId,
      safeActionChoiceId: input.safeActionChoiceId,
      layoutConsequence: input.layoutConsequence,
      readerResponse: member.readerResponse,
      readerEase: member.readerEase,
      readerReason: member.readerReason,
    }),
  );
  const primaryProblem = pickPrimaryProblem(problems);
  const cards = input.members.map((member) => buildMemberCard(member, input.danger));
  const strongestCardIndex = getStrongestEvidenceIndex(cards);
  const first = input.members[0];
  const firstChoice = input.danger.readerChoices.find(
    (item) => item.id === first?.readerResponse,
  );

  return {
    choiceLabel: firstChoice?.label ?? "",
    wasCorrect: Boolean(firstChoice?.correct),
    seconds: first?.seconds ?? 1,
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
    ease: first?.readerEase ?? "",
    reason: first?.readerReason ?? "",
    primaryProblem,
    strongestCardIndex,
    cards,
  };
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
