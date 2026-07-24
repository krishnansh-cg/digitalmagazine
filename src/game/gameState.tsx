"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  CARTOON_AVATARS,
  DANGERS,
  LAYOUTS,
  MASCOTS,
  PALETTES,
  ROLES,
  getExpectedLayoutResponse,
  getMagazineTitles,
} from "@/src/data/missionData";
import { STAGES, type StageId } from "@/src/config/stages";
import {
  GameContext,
  type GameAction,
} from "@/src/game/gameContext";
import {
  buildReaderEvidence,
  getStrongestEvidenceIndex,
} from "@/src/game/readerEvidence";
import {
  calculateFinalTier,
  isRetestImproved,
} from "@/src/game/completion";
import type {
  GameState,
  LayoutConsequence,
  LayoutResponse,
  ReaderEase,
  ReaderPhase,
  ReflectionPhase,
  RetestAttempt,
  RetestConfidence,
  RetestPhase,
  RevisionArea,
  RevisionAttempt,
  RevisionPanelPosition,
  RevisionPanelSize,
} from "@/src/game/types";

const STORAGE_KEY = "digital-magazine-mission-v2";

const initialState: GameState = {
  currentStage: "intro",
  teamMembers: ROLES.map((role) => ({
    name: "",
    role: role.id,
    avatar: "",
    avatarType: "",
    confirmed: false,
    selfieCaptures: 0,
  })),
  roles: ROLES.map((role) => role.id),
  avatarChoices: [],
  teamName: "",
  teamNameMode: "",
  teamSetupIndex: 0,
  teamSetupPhase: "members",
  readerTeamSize: 0,
  readerTeamMembers: [],
  readerTeamSetupIndex: 0,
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
  layoutResponse: "",
  layoutConsequence: "",
  readerPhase: "magazine",
  readerResponse: "",
  readerEase: "",
  readerReason: "",
  readerEvidence: null,
  readerStartedAt: null,
  readerCheckIndex: 0,
  readerCheckResponses: [],
  diagnosisAttempts: [],
  hintUse: 0,
  selectedDiagnosis: "",
  selectedEvidenceCard: null,
  revisedArea: "",
  revisionDraft: "",
  revisionOption: "",
  revisionTemplate: "",
  revisionPanelPosition: "",
  revisionPanelSize: "",
  revisionRound: 1,
  revisionHistory: [],
  beforeState: "",
  afterState: "",
  retestPhase: "handoff",
  retestResponse: "",
  retestConfidence: "",
  retestReason: "",
  retestAttempts: [],
  retestResult: null,
  retestCheckIndex: 0,
  retestMemberResults: [],
  reflectionPhase: "sentence",
  reflectionChanged: "",
  reflectionBecause: "",
  reflectionAfter: "",
  reflectionSentence: "",
  reflectionCustom: "",
  reflection: "",
  coSignState: [false, false, false, false],
  finalTier: "",
};

function nextStage(current: StageId): StageId {
  const index = STAGES.findIndex((stage) => stage.id === current);
  return STAGES[Math.min(index + 1, STAGES.length - 1)].id;
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_TEAM_MEMBER": {
      const teamMembers = state.teamMembers.map((member, index) =>
        index === action.index
          ? ({ ...member, [action.field]: action.value } as GameState["teamMembers"][number])
          : member,
      );
      return {
        ...state,
        teamMembers,
        avatarChoices: teamMembers.map((member) => member.avatar),
      };
    }
    case "CONFIRM_TEAM_MEMBER": {
      const teamMembers = state.teamMembers.map((member, index) =>
        index === action.index ? { ...member, confirmed: true } : member,
      );
      const isLastMember = action.index >= ROLES.length - 1;
      return {
        ...state,
        teamMembers,
        teamSetupIndex: isLastMember ? ROLES.length : action.index + 1,
        teamSetupPhase: isLastMember ? "name" : "members",
      };
    }
    case "SET_READER_TEAM_SIZE": {
      if (action.size === state.readerTeamSize) return state;
      return {
        ...state,
        readerTeamSize: action.size,
        readerTeamMembers: Array.from({ length: action.size }, () => ({
          name: "",
          role: "",
          avatar: "",
          avatarType: "",
          confirmed: false,
          selfieCaptures: 0,
        })),
        readerTeamSetupIndex: 0,
        teamSetupPhase: "reader-members",
      };
    }
    case "SET_READER_TEAM_MEMBER": {
      const readerTeamMembers = state.readerTeamMembers.map((member, index) =>
        index === action.index
          ? ({ ...member, [action.field]: action.value } as GameState["readerTeamMembers"][number])
          : member,
      );
      return { ...state, readerTeamMembers };
    }
    case "CONFIRM_READER_TEAM_MEMBER": {
      const readerTeamMembers = state.readerTeamMembers.map((member, index) =>
        index === action.index ? { ...member, confirmed: true } : member,
      );
      const isLastMember = action.index >= state.readerTeamSize - 1;
      return {
        ...state,
        readerTeamMembers,
        readerTeamSetupIndex: isLastMember ? state.readerTeamSize : action.index + 1,
        teamSetupPhase: isLastMember ? "ready" : "reader-members",
      };
    }
    case "REVIEW_DANGER":
      return {
        ...state,
        reviewedDangers: state.reviewedDangers.includes(action.dangerId)
          ? state.reviewedDangers
          : [...state.reviewedDangers, action.dangerId],
      };
    case "SELECT_DANGER":
      return state.selectedDanger === action.dangerId
        ? state
        : {
            ...state,
            selectedDanger: action.dangerId,
            selectionReason: "",
            storyChoices: [],
            unsafePartChoice: "",
            safeActionChoice: "",
            whyItHelpsChoice: "",
            magazineIdentity: "",
            palette: "",
            mascotOrIcon: "",
            layout: "",
            layoutResponse: "",
            layoutConsequence: "",
            readerPhase: "magazine",
            readerResponse: "",
            readerEase: "",
            readerReason: "",
            readerEvidence: null,
            readerCheckIndex: 0,
            readerCheckResponses: [],
            diagnosisAttempts: [],
            hintUse: 0,
            selectedDiagnosis: "",
            selectedEvidenceCard: null,
            revisedArea: "",
            revisionDraft: "",
            revisionOption: "",
            revisionTemplate: "",
            revisionPanelPosition: "",
            revisionPanelSize: "",
            revisionRound: 1,
            revisionHistory: [],
            beforeState: "",
            afterState: "",
            retestPhase: "handoff",
            retestResponse: "",
            retestConfidence: "",
            retestReason: "",
            retestAttempts: [],
            retestResult: null,
            retestCheckIndex: 0,
            retestMemberResults: [],
            reflectionPhase: "sentence",
            reflectionChanged: "",
            reflectionBecause: "",
            reflectionAfter: "",
            reflectionSentence: "",
            reflectionCustom: "",
            reflection: "",
            coSignState: [false, false, false, false],
            finalTier: "",
          };
    case "SELECT_LAYOUT": {
      const layout = LAYOUTS.find((item) => item.id === action.layoutId);
      if (!layout) return state;
      return {
        ...state,
        layout: layout.id,
        layoutResponse: "",
        layoutConsequence: layout.consequence,
      };
    }
    case "NEXT_STAGE":
      return { ...state, currentStage: nextStage(state.currentStage) };
    case "GO_STAGE":
      return { ...state, currentStage: action.stage };
    case "START_READER":
      return {
        ...state,
        readerStartedAt: Date.now(),
        readerPhase: "magazine",
        readerResponse: "",
        readerEase: "",
        readerReason: "",
        currentStage: "reader",
      };
    case "SET_READER_PHASE":
      return { ...state, readerPhase: action.phase };
    case "SUBMIT_READER": {
      const seconds = state.readerStartedAt
        ? Math.max(1, Math.round((Date.now() - state.readerStartedAt) / 1000))
        : 1;
      const danger =
        DANGERS.find((item) => item.id === state.selectedDanger) ?? DANGERS[0];
      const choice = danger.readerChoices.find(
        (item) => item.id === state.readerResponse,
      );
      const entry = {
        memberIndex: state.readerCheckIndex,
        response: state.readerResponse,
        ease: state.readerEase,
        reason: state.readerReason,
        wasCorrect: Boolean(choice?.correct),
        seconds,
      };
      const readerCheckResponses = [...state.readerCheckResponses, entry];
      const isLastMember = state.readerCheckIndex >= state.readerTeamSize - 1;

      if (!isLastMember) {
        return {
          ...state,
          readerCheckResponses,
          readerCheckIndex: state.readerCheckIndex + 1,
          readerResponse: "",
          readerEase: "",
          readerReason: "",
          currentStage: "handoff",
        };
      }

      const members = readerCheckResponses.map((response) => {
        const member = state.readerTeamMembers[response.memberIndex];
        return {
          name: member?.name || `Reader ${response.memberIndex + 1}`,
          avatar: member?.avatar ?? "",
          avatarType: member?.avatarType ?? ("" as const),
          readerResponse: response.response,
          readerEase: response.ease,
          readerReason: response.reason,
          seconds: response.seconds,
        };
      });
      const readerEvidence = buildReaderEvidence({
        danger,
        storyChoiceId: state.storyChoices[0] ?? "",
        safeActionChoiceId: state.safeActionChoice,
        layoutConsequence: state.layoutConsequence,
        members,
      });
      return {
        ...state,
        readerCheckResponses,
        readerCheckIndex: 0,
        readerEvidence,
        currentStage: "evidence",
      };
    }
    case "ADD_DIAGNOSIS": {
      const diagnosisAttempts = [...state.diagnosisAttempts, action.answer];
      const unsupportedAttempts = diagnosisAttempts.filter((attempt) =>
        attempt.endsWith("|no"),
      ).length;
      return {
        ...state,
        diagnosisAttempts,
        hintUse:
          unsupportedAttempts >= 2 ? Math.max(1, state.hintUse) : state.hintUse,
      };
    }
    case "USE_HINT":
      return { ...state, hintUse: state.hintUse + 1 };
    case "CONFIRM_REVISION":
      return {
        ...state,
        revisedArea: action.area,
        revisionHistory: [
          ...state.revisionHistory,
          { area: action.area, before: action.before, after: action.after },
        ],
        beforeState:
          state.revisionHistory.length === 0 ? action.before : state.beforeState,
        afterState: action.after,
        retestPhase: "handoff",
        retestResponse: "",
        retestConfidence: "",
        retestReason: "",
        retestResult: null,
        retestCheckIndex: 0,
        currentStage: "retest",
      };
    case "START_SECOND_REVISION":
      return {
        ...state,
        currentStage: "fix",
        revisionRound: 2,
        revisionOption: "",
        revisionDraft:
          state.revisedArea === "words" || state.revisedArea === "example"
            ? state.afterState
            : state.revisionDraft,
        retestResponse: "",
        retestConfidence: "",
        retestReason: "",
        retestResult: null,
        retestCheckIndex: 0,
      };
    case "RECORD_RETEST_MEMBER": {
      const memberIndex = state.retestCheckIndex;
      const attempt = state.revisionRound;
      const entry = {
        memberIndex,
        attempt,
        response: action.response,
        wasCorrect: action.wasCorrect,
        confidence: action.confidence,
        reason: action.reason,
      };
      const retestMemberResults = [...state.retestMemberResults, entry];
      const isLastMember = memberIndex >= state.readerTeamSize - 1;

      if (!isLastMember) {
        return {
          ...state,
          retestMemberResults,
          retestCheckIndex: memberIndex + 1,
          retestResponse: "",
          retestConfidence: "",
          retestReason: "",
          retestPhase: "handoff",
        };
      }

      const roundResults = retestMemberResults.filter(
        (result) => result.attempt === attempt,
      );
      const perMemberOk = roundResults.map((result) =>
        isRetestImproved({
          evidence: state.readerEvidence,
          wasCorrect: result.wasCorrect,
          confidence: result.confidence,
          reason: result.reason,
          area: state.revisedArea,
        }),
      );
      const passCount = perMemberOk.filter(Boolean).length;
      const improved = passCount > roundResults.length / 2;
      const repIndex = improved
        ? perMemberOk.indexOf(true)
        : perMemberOk.indexOf(false);
      const rep = roundResults[repIndex === -1 ? 0 : repIndex];
      const retestResult = {
        response: rep.response,
        wasCorrect: rep.wasCorrect,
        confidence: rep.confidence,
        reason: rep.reason,
        attempt: state.retestAttempts.length + 1,
        improved,
      };
      return {
        ...state,
        retestMemberResults,
        retestCheckIndex: 0,
        retestResult,
        retestAttempts: [...state.retestAttempts, retestResult],
        retestPhase: "result",
      };
    }
    case "TOGGLE_COSIGN":
      return {
        ...state,
        coSignState: state.coSignState.map((signed, index) =>
          index === action.index ? !signed : signed,
        ),
      };
    case "FINALIZE": {
      const finalTier = calculateFinalTier({
        improved: Boolean(state.retestResult?.improved),
        retestAttempts: state.retestAttempts.length,
        diagnosisAttempts: state.diagnosisAttempts.length,
        hintUse: state.hintUse,
      });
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

function loadState(): GameState {
  if (typeof window === "undefined") return initialState;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed = JSON.parse(saved) as Partial<GameState>;
    const validStage = STAGES.some((stage) => stage.id === parsed.currentStage);
    const currentStage = validStage ? (parsed.currentStage as StageId) : "intro";
    const savedMembers = Array.isArray(parsed.teamMembers) ? parsed.teamMembers : [];
    const teamMembers = ROLES.map((role, index) => {
      const saved = savedMembers[index];
      const name = typeof saved?.name === "string" ? saved.name.slice(0, 16) : "";
      const isSelfie = typeof saved?.avatar === "string" && saved.avatar.startsWith("data:image/");
      const savedCartoon = CARTOON_AVATARS.some((avatar) => avatar.id === saved?.avatar)
        ? saved?.avatar
        : "";
      const legacyCartoon = name && saved?.avatar && !savedCartoon
        ? CARTOON_AVATARS[index].id
        : "";
      const avatar = isSelfie ? saved.avatar : savedCartoon || legacyCartoon;
      const avatarType = isSelfie ? "selfie" : avatar ? "cartoon" : "";
      return {
        name,
        role: role.id,
        avatar,
        avatarType,
        confirmed: typeof saved?.confirmed === "boolean" ? saved.confirmed : Boolean(name),
        selfieCaptures:
          typeof saved?.selfieCaptures === "number"
            ? Math.min(saved.selfieCaptures, 2)
            : isSelfie
              ? 1
              : 0,
      } satisfies GameState["teamMembers"][number];
    });
    const readerTeamSize: 0 | 2 | 3 | 4 = [0, 2, 3, 4].includes(
      parsed.readerTeamSize as number,
    )
      ? (parsed.readerTeamSize as 0 | 2 | 3 | 4)
      : 0;
    const savedReaderMembers = Array.isArray(parsed.readerTeamMembers)
      ? parsed.readerTeamMembers
      : [];
    const readerTeamMembers = Array.from({ length: readerTeamSize }, (_, index) => {
      const saved = savedReaderMembers[index];
      const name = typeof saved?.name === "string" ? saved.name.slice(0, 16) : "";
      const isSelfie =
        typeof saved?.avatar === "string" && saved.avatar.startsWith("data:image/");
      const savedCartoon = CARTOON_AVATARS.some((avatar) => avatar.id === saved?.avatar)
        ? saved?.avatar
        : "";
      const avatar = isSelfie ? saved.avatar : savedCartoon;
      const avatarType: "cartoon" | "selfie" | "" = isSelfie
        ? "selfie"
        : avatar
          ? "cartoon"
          : "";
      return {
        name,
        role: "",
        avatar,
        avatarType,
        confirmed: typeof saved?.confirmed === "boolean" ? saved.confirmed : Boolean(name),
        selfieCaptures:
          typeof saved?.selfieCaptures === "number"
            ? Math.min(saved.selfieCaptures, 2)
            : isSelfie
              ? 1
              : 0,
      } satisfies GameState["readerTeamMembers"][number];
    });
    const firstOpenReaderMember = readerTeamMembers.findIndex(
      (member) => !member.confirmed,
    );
    const readerTeamSetupIndex =
      typeof parsed.readerTeamSetupIndex === "number"
        ? Math.min(Math.max(parsed.readerTeamSetupIndex, 0), readerTeamSize)
        : firstOpenReaderMember === -1
          ? readerTeamSize
          : firstOpenReaderMember;
    const readerCheckIndex =
      typeof parsed.readerCheckIndex === "number"
        ? Math.min(Math.max(parsed.readerCheckIndex, 0), Math.max(readerTeamSize - 1, 0))
        : 0;
    const retestCheckIndex =
      typeof parsed.retestCheckIndex === "number"
        ? Math.min(Math.max(parsed.retestCheckIndex, 0), Math.max(readerTeamSize - 1, 0))
        : 0;
    const readerCheckResponses = Array.isArray(parsed.readerCheckResponses)
      ? parsed.readerCheckResponses.filter(
          (entry): entry is GameState["readerCheckResponses"][number] =>
            Boolean(entry) &&
            typeof entry.memberIndex === "number" &&
            typeof entry.response === "string" &&
            typeof entry.wasCorrect === "boolean" &&
            typeof entry.seconds === "number",
        )
      : [];
    const retestMemberResults = Array.isArray(parsed.retestMemberResults)
      ? parsed.retestMemberResults.filter(
          (entry): entry is GameState["retestMemberResults"][number] =>
            Boolean(entry) &&
            typeof entry.memberIndex === "number" &&
            (entry.attempt === 1 || entry.attempt === 2) &&
            typeof entry.response === "string" &&
            typeof entry.wasCorrect === "boolean",
        )
      : [];
    const legacyDangerMap: Record<string, string> = {
      "password-ask": "shared-password",
      "prize-link": "game-chat-link",
      "photo-request": "personal-details",
      "mean-message": "online-meet",
    };
    const dangerIds = new Set(DANGERS.map((danger) => danger.id));
    const rawSelectedDanger =
      typeof parsed.selectedDanger === "string" ? parsed.selectedDanger : "";
    const selectedDanger = dangerIds.has(rawSelectedDanger)
      ? rawSelectedDanger
      : legacyDangerMap[rawSelectedDanger] ?? "";
    const selectedDangerData = DANGERS.find((danger) => danger.id === selectedDanger);
    const pastMessage =
      STAGES.findIndex((stage) => stage.id === currentStage) >
      STAGES.findIndex((stage) => stage.id === "message");
    const firstCorrectId = (choices: Array<{ id: string; correct?: boolean }>) =>
      choices.find((choice) => choice.correct)?.id ?? "";
    const validChoice = (
      choices: Array<{ id: string }>,
      value: unknown,
      fallback = "",
    ) =>
      typeof value === "string" && choices.some((choice) => choice.id === value)
        ? value
        : fallback;
    const parsedStoryChoice = Array.isArray(parsed.storyChoices)
      ? parsed.storyChoices[0]
      : "";
    const storyChoice = selectedDangerData
      ? validChoice(
          selectedDangerData.scenarios,
          parsedStoryChoice,
          pastMessage ? selectedDangerData.scenarios[0]?.id ?? "" : "",
        )
      : "";
    const unsafePartChoice = selectedDangerData
      ? validChoice(
          selectedDangerData.unsafeParts,
          parsed.unsafePartChoice,
          pastMessage ? firstCorrectId(selectedDangerData.unsafeParts) : "",
        )
      : "";
    const safeActionChoice = selectedDangerData
      ? validChoice(
          selectedDangerData.safeActions,
          parsed.safeActionChoice,
          pastMessage ? firstCorrectId(selectedDangerData.safeActions) : "",
        )
      : "";
    const whyItHelpsChoice = selectedDangerData
      ? validChoice(
          selectedDangerData.whyChoices,
          parsed.whyItHelpsChoice,
          pastMessage ? firstCorrectId(selectedDangerData.whyChoices) : "",
        )
      : "";
    const reviewedDangers = Array.from(
      new Set(
        (Array.isArray(parsed.reviewedDangers) ? parsed.reviewedDangers : [])
          .map((dangerId) => legacyDangerMap[dangerId] ?? dangerId)
          .filter((dangerId) => dangerIds.has(dangerId)),
      ),
    );
    const rawReason = typeof parsed.selectionReason === "string" ? parsed.selectionReason : "";
    const selectionReason =
      ["easy", "harm", "hidden"].includes(rawReason) || rawReason.startsWith("own:")
        ? rawReason
        : selectedDanger
          ? "easy"
          : "";
    const pastIdentity =
      STAGES.findIndex((stage) => stage.id === currentStage) >
      STAGES.findIndex((stage) => stage.id === "identity");
    const titleOptions = getMagazineTitles(selectedDanger);
    const legacyTitleMap: Record<string, string> = {
      spark: titleOptions[0]?.id ?? "",
      zoom: titleOptions[1]?.id ?? "",
      crew: titleOptions[2]?.id ?? "",
    };
    const rawIdentity =
      typeof parsed.magazineIdentity === "string" ? parsed.magazineIdentity : "";
    const magazineIdentity = rawIdentity.startsWith("custom:")
      ? `custom:${rawIdentity.slice("custom:".length, "custom:".length + 18)}`
      : titleOptions.some((title) => title.id === rawIdentity)
        ? rawIdentity
        : legacyTitleMap[rawIdentity] || (pastIdentity ? titleOptions[0]?.id ?? "" : "");
    const palette = PALETTES.some((item) => item.id === parsed.palette)
      ? parsed.palette ?? ""
      : pastIdentity
        ? PALETTES[0].id
        : "";
    const rawMascot = parsed.mascotOrIcon === "star" ? "spark" : parsed.mascotOrIcon;
    const mascotOrIcon = MASCOTS.some((item) => item.id === rawMascot)
      ? rawMascot ?? ""
      : pastIdentity
        ? MASCOTS[0].id
        : "";
    const legacyLayoutMap: Record<string, string> = {
      steps: "split-spotlight",
      split: "split-spotlight",
      story: "hero-story",
    };
    const rawLayout =
      typeof parsed.layout === "string"
        ? legacyLayoutMap[parsed.layout] ?? parsed.layout
        : "";
    const layoutData =
      LAYOUTS.find((item) => item.id === rawLayout) ??
      (pastIdentity ? LAYOUTS[0] : undefined);
    const layout = layoutData?.id ?? "";
    const layoutConsequence: LayoutConsequence = layoutData?.consequence ?? "";
    const expectedLayoutResponse: LayoutResponse =
      getExpectedLayoutResponse(layoutConsequence);
    const layoutResponse: LayoutResponse = ["yes", "small", "scroll"].includes(
      parsed.layoutResponse ?? "",
    )
      ? (parsed.layoutResponse as LayoutResponse)
      : pastIdentity
        ? expectedLayoutResponse
        : "";
    const readerPhase: ReaderPhase = ["magazine", "challenge", "feedback"].includes(
      parsed.readerPhase ?? "",
    )
      ? (parsed.readerPhase as ReaderPhase)
      : "magazine";
    const readerResponse = selectedDangerData
      ? validChoice(
          selectedDangerData.readerChoices,
          parsed.readerResponse,
          "",
        )
      : "";
    const legacyEase =
      parsed.readerEvidence?.wasCorrect === true ? "yes" : "unsure";
    const readerEase: ReaderEase = ["yes", "confusing", "unsure"].includes(
      parsed.readerEase ?? "",
    )
      ? (parsed.readerEase as ReaderEase)
      : parsed.readerEvidence
        ? legacyEase
        : "";
    const rawReaderReason =
      typeof parsed.readerReason === "string" ? parsed.readerReason : "";
    const readerReason =
      ["easy-find", "words-unclear", "example-different", "hard-find"].includes(
        rawReaderReason,
      ) || rawReaderReason.startsWith("own:")
        ? rawReaderReason.slice(0, 36)
        : parsed.readerEvidence
          ? layoutConsequence === "small" || layoutConsequence === "scroll"
            ? "hard-find"
            : parsed.readerEvidence.wasCorrect
              ? "easy-find"
              : "example-different"
          : "";
    const readerEvidence =
      parsed.readerEvidence &&
      Array.isArray(parsed.readerEvidence.cards) &&
      parsed.readerEvidence.cards.length >= 2 &&
      parsed.readerEvidence.cards.every(
        (card) =>
          card &&
          typeof card.name === "string" &&
          ["Got it", "Almost", "Missed it"].includes(card.status),
      )
        ? {
            ...parsed.readerEvidence,
            layoutConsequence,
            strongestCardIndex:
              typeof parsed.readerEvidence.strongestCardIndex === "number"
                ? Math.min(
                    Math.max(parsed.readerEvidence.strongestCardIndex, 0),
                    parsed.readerEvidence.cards.length - 1,
                  )
                : getStrongestEvidenceIndex(parsed.readerEvidence.cards),
          }
        : null;
    const selectedEvidenceCard =
      typeof parsed.selectedEvidenceCard === "number" &&
      readerEvidence &&
      parsed.selectedEvidenceCard >= 0 &&
      parsed.selectedEvidenceCard < readerEvidence.cards.length
        ? parsed.selectedEvidenceCard
        : null;
    const rawRevisionArea = (parsed as { revisedArea?: unknown }).revisedArea;
    const savedRevisionArea: string =
      typeof rawRevisionArea === "string" ? rawRevisionArea : "";
    const legacyRevisionArea =
      savedRevisionArea === "safe-step" ? "words" : savedRevisionArea;
    const revisionArea: RevisionArea = ["words", "example", "layout"].includes(
      legacyRevisionArea ?? "",
    )
      ? (legacyRevisionArea as RevisionArea)
      : "";
    const revisionDraft =
      typeof parsed.revisionDraft === "string"
        ? parsed.revisionDraft.slice(0, 48)
        : revisionArea === "words" || revisionArea === "example"
          ? typeof parsed.afterState === "string"
            ? parsed.afterState.slice(0, 48)
            : ""
          : "";
    const revisionOption =
      typeof parsed.revisionOption === "string"
        ? parsed.revisionOption.slice(0, 64)
        : "";
    const revisionTemplate = LAYOUTS.some(
      (item) => item.id === parsed.revisionTemplate,
    )
      ? parsed.revisionTemplate ?? ""
      : "";
    const revisionPanelPosition: RevisionPanelPosition = ["side", "top"].includes(
      parsed.revisionPanelPosition ?? "",
    )
      ? (parsed.revisionPanelPosition as RevisionPanelPosition)
      : "";
    const revisionPanelSize: RevisionPanelSize = [
      "large",
      "extra-large",
    ].includes(parsed.revisionPanelSize ?? "")
      ? (parsed.revisionPanelSize as RevisionPanelSize)
      : "";
    const revisionHistory: RevisionAttempt[] = Array.isArray(
      parsed.revisionHistory,
    )
      ? parsed.revisionHistory
          .filter(
            (attempt): attempt is RevisionAttempt =>
              Boolean(attempt) &&
              ["words", "example", "layout"].includes(attempt.area) &&
              typeof attempt.before === "string" &&
              typeof attempt.after === "string",
          )
          .slice(0, 2)
      : revisionArea &&
          typeof parsed.beforeState === "string" &&
          typeof parsed.afterState === "string"
        ? [
            {
              area: revisionArea,
              before: parsed.beforeState,
              after: parsed.afterState,
            },
          ]
        : [];
    const revisionRound: 1 | 2 =
      parsed.revisionRound === 2 || revisionHistory.length > 1 ? 2 : 1;
    const retestPhase: RetestPhase = [
      "handoff",
      "magazine",
      "challenge",
      "feedback",
      "result",
    ].includes(parsed.retestPhase ?? "")
      ? (parsed.retestPhase as RetestPhase)
      : "handoff";
    const retestConfidence: RetestConfidence = [
      "sure",
      "maybe",
      "unsure",
    ].includes(parsed.retestConfidence ?? "")
      ? (parsed.retestConfidence as RetestConfidence)
      : "";
    const normalizeRetestAttempt = (
      attempt: Partial<RetestAttempt> | null | undefined,
      index: number,
    ): RetestAttempt | null => {
      if (!attempt || typeof attempt.response !== "string") return null;
      const confidence: RetestConfidence = ["sure", "maybe", "unsure"].includes(
        attempt.confidence ?? "",
      )
        ? (attempt.confidence as RetestConfidence)
        : attempt.wasCorrect
          ? "sure"
          : "unsure";
      const fallbackReason =
        revisionArea === "words"
          ? "clear-action"
          : revisionArea === "example"
            ? "new-example"
            : revisionArea === "layout"
              ? "found-step"
              : "";
      const reason =
        typeof attempt.reason === "string" && attempt.reason
          ? attempt.reason.slice(0, 40)
          : fallbackReason;
      const wasCorrect = Boolean(attempt.wasCorrect);
      return {
        response: attempt.response,
        wasCorrect,
        confidence,
        reason,
        attempt: index + 1,
        improved:
          typeof attempt.improved === "boolean"
            ? attempt.improved
            : isRetestImproved({
                evidence: readerEvidence,
                wasCorrect,
                confidence,
                reason,
                area: revisionArea,
              }),
      };
    };
    const parsedRetestAttempts = Array.isArray(parsed.retestAttempts)
      ? parsed.retestAttempts
          .map((attempt, index) => normalizeRetestAttempt(attempt, index))
          .filter((attempt): attempt is RetestAttempt => Boolean(attempt))
          .slice(0, 2)
      : [];
    const legacyRetestResult = normalizeRetestAttempt(parsed.retestResult, 0);
    const retestAttempts =
      parsedRetestAttempts.length > 0
        ? parsedRetestAttempts
        : legacyRetestResult
          ? [legacyRetestResult]
          : [];
    const retestResult =
      retestAttempts.length > 0
        ? retestAttempts[retestAttempts.length - 1]
        : null;
    const reflectionPhase: ReflectionPhase =
      parsed.reflectionPhase === "skill" ? "skill" : "sentence";
    const validReflectionArea = (value: unknown): RevisionArea =>
      typeof value === "string" &&
      ["words", "example", "layout"].includes(value)
        ? (value as RevisionArea)
        : "";
    const reflectionChanged = validReflectionArea(parsed.reflectionChanged);
    const reflectionBecause = validReflectionArea(parsed.reflectionBecause);
    const reflectionAfter = validReflectionArea(parsed.reflectionAfter);
    const reflectionSentence =
      typeof parsed.reflectionSentence === "string"
        ? parsed.reflectionSentence.slice(0, 180)
        : "";
    const reflectionCustom =
      typeof parsed.reflectionCustom === "string"
        ? parsed.reflectionCustom.slice(0, 60)
        : "";
    const legacyReflectionMap: Record<string, string> = {
      test: "testing",
      change: "testing",
      team: "own",
    };
    const rawReflection =
      typeof parsed.reflection === "string" ? parsed.reflection : "";
    const reflection = ["clear-words", "placement", "testing", "own"].includes(
      rawReflection,
    )
      ? rawReflection
      : legacyReflectionMap[rawReflection] ?? "";
    const legacyTierMap: Record<string, string> = {
      "Clarity Champions": "Lead Editors",
      "Safety Editors": "Staff Writers",
      "Brave Builders": "Cub Reporters",
    };
    const finalTier =
      typeof parsed.finalTier === "string"
        ? legacyTierMap[parsed.finalTier] ?? parsed.finalTier
        : "";
    const allConfirmed = teamMembers.every((member) => member.confirmed);
    const firstOpenMember = teamMembers.findIndex((member) => !member.confirmed);
    const validSetupPhase = [
      "members",
      "name",
      "reader-size",
      "reader-members",
      "ready",
    ].includes(parsed.teamSetupPhase ?? "");
    const restoredPhase = validSetupPhase
      ? (parsed.teamSetupPhase as GameState["teamSetupPhase"])
      : currentStage !== "intro" && currentStage !== "team"
        ? "ready"
        : allConfirmed
          ? parsed.teamName
            ? "ready"
            : "name"
          : "members";
    return {
      ...initialState,
      ...parsed,
      currentStage,
      teamMembers,
      roles: ROLES.map((role) => role.id),
      avatarChoices: teamMembers.map((member) => member.avatar),
      readerTeamSize,
      readerTeamMembers,
      readerTeamSetupIndex,
      readerCheckIndex,
      readerCheckResponses,
      retestCheckIndex,
      retestMemberResults,
      reviewedDangers,
      selectedDanger,
      selectionReason,
      storyChoices: storyChoice ? [storyChoice] : [],
      unsafePartChoice,
      safeActionChoice,
      whyItHelpsChoice,
      magazineIdentity,
      palette,
      mascotOrIcon,
      layout,
      layoutResponse,
      layoutConsequence,
      readerPhase,
      readerResponse,
      readerEase,
      readerReason,
      readerEvidence,
      selectedEvidenceCard,
      revisedArea: revisionArea,
      revisionDraft,
      revisionOption,
      revisionTemplate,
      revisionPanelPosition,
      revisionPanelSize,
      revisionRound,
      revisionHistory,
      retestPhase,
      retestResponse:
        typeof parsed.retestResponse === "string"
          ? parsed.retestResponse.slice(0, 64)
          : "",
      retestConfidence,
      retestReason:
        typeof parsed.retestReason === "string"
          ? parsed.retestReason.slice(0, 40)
          : "",
      retestAttempts,
      retestResult,
      reflectionPhase,
      reflectionChanged,
      reflectionBecause,
      reflectionAfter,
      reflectionSentence,
      reflectionCustom,
      reflection,
      finalTier,
      teamSetupIndex:
        typeof parsed.teamSetupIndex === "number"
          ? Math.min(Math.max(parsed.teamSetupIndex, 0), ROLES.length)
          : firstOpenMember === -1
            ? ROLES.length
            : firstOpenMember,
      teamSetupPhase: restoredPhase,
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
  const [state, reducerDispatch] = useReducer(gameReducer, initialState);
  const [hasHydrated, setHasHydrated] = useState(false);
  const transitionLock = useRef(false);

  const dispatch = useCallback((action: GameAction) => {
    const stageChangingActions = new Set<GameAction["type"]>([
      "NEXT_STAGE",
      "GO_STAGE",
      "START_READER",
      "SUBMIT_READER",
      "CONFIRM_REVISION",
      "START_SECOND_REVISION",
      "FINALIZE",
      "RESET",
    ]);

    if (!stageChangingActions.has(action.type) || typeof document === "undefined") {
      reducerDispatch(action);
      return;
    }

    if (transitionLock.current) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const transitionDocument = document as Document & {
      startViewTransition?: (update: () => void) => {
        finished: Promise<void>;
        ready?: Promise<void>;
        updateCallbackDone?: Promise<void>;
      };
    };

    if (reducedMotion) {
      reducerDispatch(action);
      return;
    }

    transitionLock.current = true;

    if (!transitionDocument.startViewTransition) {
      document.documentElement.dataset.stageTransition = "exiting";
      window.setTimeout(() => {
        flushSync(() => reducerDispatch(action));
        delete document.documentElement.dataset.stageTransition;
        window.setTimeout(() => {
          transitionLock.current = false;
        }, 360);
      }, 140);
      return;
    }

    document.documentElement.dataset.viewTransition = "active";
    const transition = transitionDocument.startViewTransition(() => {
      flushSync(() => reducerDispatch(action));
    });

    // In embedded/preview browsers a view transition can abort with an
    // "invalid state" error. Every promise the transition exposes (`ready`,
    // `finished`, `updateCallbackDone`) can reject in that case, so swallow
    // each one to avoid an unhandled promise rejection. The DOM update inside
    // the callback still runs, so the stage advances regardless.
    transition.ready?.catch(() => {});
    transition.updateCallbackDone?.catch(() => {});
    transition.finished
      .catch(() => {})
      .finally(() => {
        transitionLock.current = false;
        delete document.documentElement.dataset.viewTransition;
      });
  }, []);

  useEffect(() => {
    const savedState = loadState();
    queueMicrotask(() => {
      reducerDispatch({ type: "HYDRATE", state: savedState });
      setHasHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hasHydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [hasHydrated, state]);

  const value = useMemo(() => ({ state, dispatch }), [dispatch, state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
