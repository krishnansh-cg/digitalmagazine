import type { Choice, ReaderScenario } from "@/src/data/missionData";
import type { RevisionArea } from "@/src/game/types";

export type RetestContent = {
  scenarios: [ReaderScenario, ReaderScenario];
};

export const RETEST_CONTENT: Record<string, RetestContent> = {
  "shared-password": {
    scenarios: [
      {
        character: "Mina",
        prompt: "Mina shared a club login. Later, her profile name changed.",
        question: "What should the child do?",
      },
      {
        character: "Jay",
        prompt: "A cousin used Jay’s shared password and locked him out.",
        question: "What should the child do?",
      },
    ],
  },
  "game-chat-link": {
    scenarios: [
      {
        character: "Ana",
        prompt: "A chat player sends Ana a bonus-gem link and asks her to log in.",
        question: "What should the child do?",
      },
      {
        character: "Ivo",
        prompt: "A stranger sends Ivo a game-pass link and asks for his password.",
        question: "What should the child do?",
      },
    ],
  },
  "personal-details": {
    scenarios: [
      {
        character: "Ravi",
        prompt: "A drawing-app friend asks Ravi for his school and street.",
        question: "What should the child do?",
      },
      {
        character: "Mei",
        prompt: "A quiz player asks Mei for her phone number and home address.",
        question: "What should the child do?",
      },
    ],
  },
  "online-meet": {
    scenarios: [
      {
        character: "Zoe",
        prompt: "An online teammate asks Zoe to meet alone near the library.",
        question: "What should the child do?",
      },
      {
        character: "Arjun",
        prompt: "A new game friend asks Arjun to meet without an adult.",
        question: "What should the child do?",
      },
    ],
  },
};

export const RETEST_CONFIDENCE: Choice[] = [
  { id: "sure", label: "Very sure", icon: "✓" },
  { id: "maybe", label: "A little sure", icon: "◐" },
  { id: "unsure", label: "Not sure", icon: "?" },
];

export const RETEST_REASONS: Record<Exclude<RevisionArea, "">, Choice[]> = {
  words: [
    { id: "clear-action", label: "The words told us what to do.", icon: "💬" },
    { id: "found-step", label: "The safe step was easy to find.", icon: "👀" },
    { id: "guessed", label: "We had to guess.", icon: "?" },
  ],
  example: [
    { id: "new-example", label: "The new story made sense.", icon: "🔄" },
    { id: "clear-action", label: "The words told us what to do.", icon: "💬" },
    { id: "felt-different", label: "The story still felt different.", icon: "?" },
  ],
  layout: [
    { id: "found-step", label: "The safe step was easy to find.", icon: "👀" },
    { id: "clear-action", label: "The words told us what to do.", icon: "💬" },
    { id: "hard-find", label: "The safe step was hard to find.", icon: "?" },
  ],
};

export const BIGGER_SKILLS: Choice[] = [
  { id: "clear-words", label: "Clear words help people act", icon: "💬" },
  { id: "placement", label: "Placement helps people notice", icon: "👀" },
  { id: "testing", label: "Testing helps us improve", icon: "🔄" },
  { id: "own", label: "Our own idea", icon: "✎" },
];

export const REFLECTION_PARTS = {
  changed: [
    { id: "words", label: "the words", icon: "💬" },
    { id: "example", label: "the example", icon: "🔄" },
    { id: "layout", label: "the layout", icon: "◫" },
  ],
  because: [
    { id: "words", label: "did not know what to do", icon: "💬" },
    { id: "example", label: "thought it worked only in one story", icon: "🔄" },
    { id: "layout", label: "could not find the safe step", icon: "◫" },
  ],
  after: [
    { id: "words", label: "more readers chose the safe action", icon: "✓" },
    { id: "example", label: "readers understood the new example", icon: "✓" },
    { id: "layout", label: "readers found the safe step", icon: "✓" },
  ],
} as const;

export function getRetestContent(dangerId: string) {
  return RETEST_CONTENT[dangerId] ?? RETEST_CONTENT["game-chat-link"];
}
