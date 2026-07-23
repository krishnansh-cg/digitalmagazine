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
} | null;

export type RetestResult = {
  response: string;
  wasCorrect: boolean;
} | null;

export type LayoutConsequence = "" | "clear" | "small" | "scroll";
export type LayoutResponse = "" | "yes" | "small" | "scroll";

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
  readerResponse: string;
  readerEvidence: ReaderEvidence;
  readerStartedAt: number | null;
  diagnosisAttempts: string[];
  hintUse: number;
  selectedDiagnosis: string;
  revisedArea: string;
  beforeState: string;
  afterState: string;
  retestResult: RetestResult;
  reflection: string;
  coSignState: boolean[];
  finalTier: string;
};
