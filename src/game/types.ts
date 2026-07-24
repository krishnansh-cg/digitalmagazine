import type { StageId } from "@/src/config/stages";

export type TeamMember = {
  name: string;
  role: string;
  avatar: string;
  avatarType: "cartoon" | "selfie" | "";
  confirmed: boolean;
  selfieCaptures: number;
};

export type ReaderEvidence = {
  choiceLabel: string;
  wasCorrect: boolean;
  seconds: number;
  missedArea: string;
  layoutConsequence: LayoutConsequence;
  ease: ReaderEase;
  reason: string;
  primaryProblem: ReaderProblem;
  strongestCardIndex: number;
  cards: ReaderEvidenceCard[];
} | null;

export type ReaderEvidenceCard = {
  avatar: string;
  avatarType: "cartoon" | "selfie" | "";
  name: string;
  choiceLabel: string;
  status: "Got it" | "Almost" | "Missed it";
  reason: string;
};

export type ReaderMemberResponse = {
  memberIndex: number;
  response: string;
  ease: ReaderEase;
  reason: string;
  wasCorrect: boolean;
  seconds: number;
};

export type RetestMemberResult = {
  memberIndex: number;
  attempt: 1 | 2;
  response: string;
  wasCorrect: boolean;
  confidence: RetestConfidence;
  reason: string;
};

export type RetestResult = {
  response: string;
  wasCorrect: boolean;
  confidence: RetestConfidence;
  reason: string;
  attempt: number;
  improved: boolean;
} | null;

export type LayoutConsequence = "" | "clear" | "small" | "scroll";
export type LayoutResponse = "" | "yes" | "small" | "scroll";
export type ReaderPhase = "magazine" | "challenge" | "feedback";
export type ReaderEase = "" | "yes" | "confusing" | "unsure";
export type ReaderProblem =
  | "worked"
  | "words-problem"
  | "example-problem"
  | "layout-problem";
export type RevisionArea = "" | "words" | "example" | "layout";
export type RevisionPanelPosition = "" | "side" | "top";
export type RevisionPanelSize = "" | "large" | "extra-large";
export type RetestPhase =
  | "handoff"
  | "magazine"
  | "challenge"
  | "feedback"
  | "result";
export type RetestConfidence = "" | "sure" | "maybe" | "unsure";
export type ReflectionPhase = "sentence" | "skill";
export type RetestAttempt = {
  response: string;
  wasCorrect: boolean;
  confidence: RetestConfidence;
  reason: string;
  attempt: number;
  improved: boolean;
};
export type RevisionAttempt = {
  area: Exclude<RevisionArea, "">;
  before: string;
  after: string;
};

export type GameState = {
  currentStage: StageId;
  teamMembers: TeamMember[];
  roles: string[];
  avatarChoices: string[];
  teamName: string;
  teamNameMode: "" | "preset" | "custom";
  teamSetupIndex: number;
  teamSetupPhase: "members" | "name" | "reader-size" | "reader-members" | "ready";
  readerTeamSize: 0 | 2 | 3 | 4;
  readerTeamMembers: TeamMember[];
  readerTeamSetupIndex: number;
  reviewedDangers: string[];
  selectedDanger: string;
  selectionReason: string;
  storyChoices: string[];
  unsafePartChoice: string;
  safeActionChoice: string;
  whyItHelpsChoice: string;
  magazineIdentity: string;
  palette: string;
  mascotOrIcon: string;
  layout: string;
  layoutResponse: LayoutResponse;
  layoutConsequence: LayoutConsequence;
  readerPhase: ReaderPhase;
  readerResponse: string;
  readerEase: ReaderEase;
  readerReason: string;
  readerEvidence: ReaderEvidence;
  readerStartedAt: number | null;
  readerCheckIndex: number;
  readerCheckResponses: ReaderMemberResponse[];
  diagnosisAttempts: string[];
  hintUse: number;
  selectedDiagnosis: string;
  selectedEvidenceCard: number | null;
  revisedArea: RevisionArea;
  revisionDraft: string;
  revisionOption: string;
  revisionTemplate: string;
  revisionPanelPosition: RevisionPanelPosition;
  revisionPanelSize: RevisionPanelSize;
  revisionRound: 1 | 2;
  revisionHistory: RevisionAttempt[];
  beforeState: string;
  afterState: string;
  retestPhase: RetestPhase;
  retestResponse: string;
  retestConfidence: RetestConfidence;
  retestReason: string;
  retestAttempts: RetestAttempt[];
  retestResult: RetestResult;
  retestCheckIndex: number;
  retestMemberResults: RetestMemberResult[];
  reflectionPhase: ReflectionPhase;
  reflectionChanged: RevisionArea;
  reflectionBecause: RevisionArea;
  reflectionAfter: RevisionArea;
  reflectionSentence: string;
  reflectionCustom: string;
  reflection: string;
  coSignState: boolean[];
  finalTier: string;
};
