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
  choiceLabel: string;
  status: "Got it" | "Almost" | "Missed it";
  reason: string;
};

export type RetestResult = {
  response: string;
  wasCorrect: boolean;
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

export type GameState = {
  currentStage: StageId;
  teamMembers: TeamMember[];
  roles: string[];
  avatarChoices: string[];
  teamName: string;
  teamNameMode: "" | "preset" | "custom";
  teamSetupIndex: number;
  teamSetupPhase: "members" | "name" | "ready";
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
  beforeState: string;
  afterState: string;
  retestResult: RetestResult;
  reflection: string;
  coSignState: boolean[];
  finalTier: string;
};
