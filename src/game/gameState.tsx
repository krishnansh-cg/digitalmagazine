"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import { AVATARS, ROLES } from "@/src/data/missionData";
import { STAGES, type StageId } from "@/src/config/stages";
import type { GameState } from "@/src/game/types";

const STORAGE_KEY = "digital-magazine-mission-v1";

const initialState: GameState = {
  currentStage: "intro",
  teamMembers: ROLES.map((role, index) => ({
    name: "",
    role: role.id,
    avatar: AVATARS[index],
  })),
  roles: ROLES.map((role) => role.id),
  avatarChoices: AVATARS.slice(0, 4),
  teamName: "",
  reviewedDangers: [],
  selectedDanger: "",
  selectionReason: "",
  storyChoices: [],
  unsafePartChoice: "",
  safeActionChoice: "",
  whyItHelpsChoice: "",
  magazineIdentity: "",
  palette: "",
  mascotOrIcon: "",
  layout: "",
  readerResponse: "",
  readerEvidence: null,
  readerStartedAt: null,
  diagnosisAttempts: [],
  hintUse: 0,
  selectedDiagnosis: "",
  revisedArea: "",
  beforeState: "",
  afterState: "",
  retestResult: null,
  reflection: "",
  coSignState: [false, false, false, false],
  finalTier: "",
};

type Action =
  | { type: "SET_FIELD"; field: keyof GameState; value: GameState[keyof GameState] }
  | { type: "SET_TEAM_MEMBER"; index: number; field: "name" | "avatar"; value: string }
  | { type: "TOGGLE_REVIEWED"; dangerId: string }
  | { type: "NEXT_STAGE" }
  | { type: "GO_STAGE"; stage: StageId }
  | { type: "START_READER" }
  | {
      type: "RECORD_READER";
      response: string;
      choiceLabel: string;
      wasCorrect: boolean;
    }
  | { type: "ADD_DIAGNOSIS"; answer: string }
  | { type: "USE_HINT" }
  | { type: "SET_REVISION"; area: string; before: string; after: string }
  | { type: "RECORD_RETEST"; response: string; wasCorrect: boolean }
  | { type: "TOGGLE_COSIGN"; index: number }
  | { type: "FINALIZE" }
  | { type: "HYDRATE"; state: GameState }
  | { type: "RESET" };

function nextStage(current: StageId): StageId {
  const index = STAGES.findIndex((stage) => stage.id === current);
  return STAGES[Math.min(index + 1, STAGES.length - 1)].id;
}

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_TEAM_MEMBER": {
      const teamMembers = state.teamMembers.map((member, index) =>
        index === action.index ? { ...member, [action.field]: action.value } : member,
      );
      return {
        ...state,
        teamMembers,
        avatarChoices: teamMembers.map((member) => member.avatar),
      };
    }
    case "TOGGLE_REVIEWED":
      return {
        ...state,
        reviewedDangers: state.reviewedDangers.includes(action.dangerId)
          ? state.reviewedDangers
          : [...state.reviewedDangers, action.dangerId],
        selectedDanger: action.dangerId,
        selectionReason: state.selectedDanger === action.dangerId ? state.selectionReason : "",
      };
    case "NEXT_STAGE":
      return { ...state, currentStage: nextStage(state.currentStage) };
    case "GO_STAGE":
      return { ...state, currentStage: action.stage };
    case "START_READER":
      return {
        ...state,
        readerStartedAt: Date.now(),
        readerResponse: "",
        readerEvidence: null,
        currentStage: "reader",
      };
    case "RECORD_READER": {
      const seconds = state.readerStartedAt
        ? Math.max(1, Math.round((Date.now() - state.readerStartedAt) / 1000))
        : 1;
      return {
        ...state,
        readerResponse: action.response,
        readerEvidence: {
          choiceLabel: action.choiceLabel,
          wasCorrect: action.wasCorrect,
          seconds,
          missedArea: action.wasCorrect ? "Nothing" : "Safe step",
        },
        currentStage: "evidence",
      };
    }
    case "ADD_DIAGNOSIS":
      return {
        ...state,
        selectedDiagnosis: action.answer,
        diagnosisAttempts: [...state.diagnosisAttempts, action.answer],
      };
    case "USE_HINT":
      return { ...state, hintUse: state.hintUse + 1 };
    case "SET_REVISION":
      return {
        ...state,
        revisedArea: action.area,
        beforeState: action.before,
        afterState: action.after,
      };
    case "RECORD_RETEST":
      return {
        ...state,
        retestResult: { response: action.response, wasCorrect: action.wasCorrect },
        currentStage: "reflect",
      };
    case "TOGGLE_COSIGN":
      return {
        ...state,
        coSignState: state.coSignState.map((signed, index) =>
          index === action.index ? !signed : signed,
        ),
      };
    case "FINALIZE": {
      const score =
        (state.retestResult?.wasCorrect ? 2 : 0) +
        (state.hintUse === 0 ? 1 : 0) +
        (state.diagnosisAttempts.length <= 2 ? 1 : 0) +
        (state.coSignState.every(Boolean) ? 1 : 0);
      const finalTier = score >= 5 ? "Clarity Champions" : score >= 3 ? "Safety Editors" : "Brave Builders";
      return { ...state, finalTier, currentStage: "complete" };
    }
    case "HYDRATE":
      return action.state;
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

type GameContextValue = {
  state: GameState;
  dispatch: Dispatch<Action>;
};

const GameContext = createContext<GameContextValue | null>(null);

function loadState(): GameState {
  if (typeof window === "undefined") return initialState;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed = JSON.parse(saved) as Partial<GameState>;
    const validStage = STAGES.some((stage) => stage.id === parsed.currentStage);
    return {
      ...initialState,
      ...parsed,
      currentStage: validStage ? (parsed.currentStage as StageId) : "intro",
      teamMembers:
        Array.isArray(parsed.teamMembers) && parsed.teamMembers.length === 4
          ? parsed.teamMembers
          : initialState.teamMembers,
      coSignState:
        Array.isArray(parsed.coSignState) && parsed.coSignState.length === 4
          ? parsed.coSignState
          : initialState.coSignState,
    };
  } catch {
    return initialState;
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    const savedState = loadState();
    queueMicrotask(() => {
      dispatch({ type: "HYDRATE", state: savedState });
      setHasHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hasHydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [hasHydrated, state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used inside GameProvider");
  return context;
}
