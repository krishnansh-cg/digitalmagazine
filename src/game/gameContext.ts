"use client";

import {
  createContext,
  useContext,
  type Dispatch,
} from "react";
import type { StageId } from "@/src/config/stages";
import type {
  GameState,
  ReaderPhase,
  RetestConfidence,
  RevisionArea,
} from "@/src/game/types";

export type GameAction =
  | {
      type: "SET_FIELD";
      field: keyof GameState;
      value: GameState[keyof GameState];
    }
  | {
      type: "SET_TEAM_MEMBER";
      index: number;
      field: keyof GameState["teamMembers"][number];
      value: GameState["teamMembers"][number][keyof GameState["teamMembers"][number]];
    }
  | { type: "CONFIRM_TEAM_MEMBER"; index: number }
  | { type: "SET_READER_TEAM_SIZE"; size: 2 | 3 | 4 }
  | {
      type: "SET_READER_TEAM_MEMBER";
      index: number;
      field: keyof GameState["readerTeamMembers"][number];
      value: GameState["readerTeamMembers"][number][keyof GameState["readerTeamMembers"][number]];
    }
  | { type: "CONFIRM_READER_TEAM_MEMBER"; index: number }
  | { type: "REVIEW_DANGER"; dangerId: string }
  | { type: "SELECT_DANGER"; dangerId: string }
  | { type: "SELECT_LAYOUT"; layoutId: string }
  | { type: "NEXT_STAGE" }
  | { type: "GO_STAGE"; stage: StageId }
  | { type: "START_READER" }
  | { type: "SET_READER_PHASE"; phase: ReaderPhase }
  | { type: "SUBMIT_READER" }
  | { type: "ADD_DIAGNOSIS"; answer: string }
  | { type: "USE_HINT" }
  | {
      type: "CONFIRM_REVISION";
      area: Exclude<RevisionArea, "">;
      before: string;
      after: string;
    }
  | { type: "START_SECOND_REVISION" }
  | {
      type: "RECORD_RETEST_MEMBER";
      response: string;
      wasCorrect: boolean;
      confidence: RetestConfidence;
      reason: string;
    }
  | { type: "TOGGLE_COSIGN"; index: number }
  | { type: "FINALIZE" }
  | { type: "HYDRATE"; state: GameState }
  | { type: "RESET" };

type GameContextValue = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

export const GameContext = createContext<GameContextValue | null>(null);

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used inside GameProvider");
  return context;
}
