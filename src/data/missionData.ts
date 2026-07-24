export type Choice = {
  id: string;
  label: string;
  icon?: string;
  correct?: boolean;
  vague?: boolean;
  overlySpecific?: boolean;
};

export type ReaderScenario = {
  character: string;
  prompt: string;
  question: string;
};

export type Danger = {
  id: string;
  title: string;
  scene: string;
  icon: string;
  color: string;
  reasons: Choice[];
  scenarios: Choice[];
  unsafeParts: Choice[];
  safeActions: Choice[];
  whyChoices: Choice[];
  readerScenario: ReaderScenario;
  readerQuestion: string;
  readerChoices: Choice[];
};

const DANGER_REASONS: Choice[] = [
  { id: "easy", label: "It can happen easily", icon: "⚡" },
  { id: "harm", label: "It can cause harm", icon: "🛡️" },
  { id: "hidden", label: "It can be hard to notice", icon: "🔎" },
  { id: "own", label: "Our own reason", icon: "✎" },
];

export const DANGERS: Danger[] = [
  {
    id: "shared-password",
    title: "Shared password",
    scene: "A friend asks Asha for her game password to unlock a new level.",
    icon: "🔑",
    color: "#f1a62b",
    reasons: DANGER_REASONS,
    scenarios: [
      { id: "password-friend", label: "Asha sends her game password to a friend.", icon: "💬", correct: true },
      { id: "password-chat", label: "Ravi posts his password in a class chat.", icon: "⌨️", correct: true },
      { id: "password-player", label: "Mia shares her login with a helpful player.", icon: "🎮", correct: true, overlySpecific: true },
    ],
    unsafeParts: [
      { id: "password-shared", label: "The password was shared.", icon: "🔓", correct: true },
      { id: "level-hard", label: "The game level was hard.", icon: "🧩" },
      { id: "friend-helped", label: "A friend wanted to help.", icon: "🤝" },
      { id: "chat-color", label: "The chat used bright colors.", icon: "🎨" },
    ],
    safeActions: [
      { id: "change-with-help", label: "Change the password with adult help.", icon: "🔁", correct: true },
      { id: "password-careful", label: "Be more careful.", icon: "👀", vague: true },
      { id: "share-once", label: "Share it with one friend.", icon: "🗣️" },
      { id: "keep-password", label: "Keep using the same password.", icon: "⏩" },
    ],
    whyChoices: [
      { id: "protect-account", label: "It keeps the account protected.", icon: "🛡️", correct: true },
      { id: "win-level", label: "It helps win the level.", icon: "🏆" },
      { id: "friend-login", label: "A friend can still log in.", icon: "👥" },
      { id: "easy-remember", label: "It is easy to remember.", icon: "💭" },
    ],
    readerScenario: {
      character: "Priya",
      prompt: "Priya shared her game login. Now someone changed her avatar.",
      question: "What should Priya do?",
    },
    readerQuestion: "What should Priya do?",
    readerChoices: [
      { id: "change-with-help", label: "Change it with adult help.", icon: "🔁", correct: true },
      { id: "share-once", label: "Share it with one friend.", icon: "🗣️" },
      { id: "keep-password", label: "Keep using the password.", icon: "⏩" },
    ],
  },
  {
    id: "game-chat-link",
    title: "Unknown game-chat link",
    scene: "A player sends Noor a link for free game coins.",
    icon: "🔗",
    color: "#ff7b69",
    reasons: DANGER_REASONS,
    scenarios: [
      { id: "link-coins", label: "Noor gets a link for free game coins.", icon: "🪙", correct: true },
      { id: "link-skin", label: "A new player sends Eli a free-skin link.", icon: "🎁", correct: true },
      { id: "link-level", label: "Zara gets a link that promises a secret level.", icon: "🚪", correct: true, overlySpecific: true },
    ],
    unsafeParts: [
      { id: "unknown-link", label: "The link came from an unknown player.", icon: "❓", correct: true },
      { id: "coins-free", label: "The coins were free.", icon: "🪙" },
      { id: "game-fun", label: "The game looked fun.", icon: "🎮" },
      { id: "chat-short", label: "The message was short.", icon: "💬" },
    ],
    safeActions: [
      { id: "dont-open-link", label: "Do not open it. Tell an adult.", icon: "🛑", correct: true },
      { id: "link-careful", label: "Stay safe online.", icon: "👀", vague: true },
      { id: "open-check", label: "Open it to check.", icon: "👆" },
      { id: "send-friend", label: "Send it to a friend.", icon: "📨" },
    ],
    whyChoices: [
      { id: "adult-check-link", label: "An adult can check the link.", icon: "🔎", correct: true },
      { id: "coins-wait", label: "The coins will wait.", icon: "🪙" },
      { id: "friend-gets-link", label: "A friend gets the link too.", icon: "👥" },
      { id: "game-faster", label: "The game loads faster.", icon: "⚡" },
    ],
    readerScenario: {
      character: "Dev",
      prompt: "A player sends Dev a tournament-prize link and asks him to sign in.",
      question: "What should Dev do?",
    },
    readerQuestion: "What should Dev do?",
    readerChoices: [
      { id: "dont-open-link", label: "Do not open it. Tell an adult.", icon: "🛑", correct: true },
      { id: "open-check", label: "Open it to check.", icon: "👆" },
      { id: "send-friend", label: "Send it to a friend.", icon: "📨" },
    ],
  },
  {
    id: "personal-details",
    title: "Sharing personal details",
    icon: "💬",
    color: "#2ab7a9",
    scene: "A game player asks Luca for his school name and home address.",
    reasons: DANGER_REASONS,
    scenarios: [
      { id: "details-school", label: "Luca tells a player his school name.", icon: "🏫", correct: true },
      { id: "details-address", label: "Maya shares her home address in a game chat.", icon: "🏠", correct: true },
      { id: "details-phone", label: "Omar sends his phone number to a new player.", icon: "☎️", correct: true, overlySpecific: true },
    ],
    unsafeParts: [
      { id: "details-stranger", label: "Private details went to a stranger.", icon: "📤", correct: true },
      { id: "player-asked", label: "The player asked a question.", icon: "❔" },
      { id: "chat-game", label: "The chat was inside a game.", icon: "🎮" },
      { id: "school-name", label: "The school has a name.", icon: "🏫" },
    ],
    safeActions: [
      { id: "stop-tell-adult", label: "Stop replying. Tell a trusted adult.", icon: "🙋", correct: true },
      { id: "details-careful", label: "Be careful next time.", icon: "👀", vague: true },
      { id: "send-first-name", label: "Send only a first name.", icon: "✍️" },
      { id: "ask-theirs", label: "Ask for their details too.", icon: "🔄" },
    ],
    whyChoices: [
      { id: "details-protected", label: "It keeps private details protected.", icon: "🔒", correct: true },
      { id: "chat-ends", label: "The game chat gets shorter.", icon: "💬" },
      { id: "player-learns", label: "The player learns a new name.", icon: "🧠" },
      { id: "more-friends", label: "It helps make more friends.", icon: "👥" },
    ],
    readerScenario: {
      character: "Hana",
      prompt: "A new art-app friend asks Hana for her street and phone number.",
      question: "What should Hana do?",
    },
    readerQuestion: "What should Hana do?",
    readerChoices: [
      { id: "stop-tell-adult", label: "Stop replying. Tell a trusted adult.", icon: "🙋", correct: true },
      { id: "send-first-name", label: "Send only a first name.", icon: "✍️" },
      { id: "ask-theirs", label: "Ask for their details too.", icon: "🔄" },
    ],
  },
  {
    id: "online-meet",
    title: "Meeting an online friend",
    scene: "An online friend asks Imani to meet alone at the park after school.",
    icon: "📍",
    color: "#8f78ff",
    reasons: DANGER_REASONS,
    scenarios: [
      { id: "meet-park", label: "Imani plans to meet an online friend at the park.", icon: "🌳", correct: true },
      { id: "meet-shops", label: "Ben is asked to meet a game friend by the shops.", icon: "🏬", correct: true },
      { id: "meet-alone", label: "Sofia agrees to meet a new online friend alone.", icon: "📍", correct: true, overlySpecific: true },
    ],
    unsafeParts: [
      { id: "meet-alone-unsafe", label: "The child planned to meet alone.", icon: "📍", correct: true },
      { id: "park-near", label: "The park was nearby.", icon: "🌳" },
      { id: "friend-plays", label: "The friend liked the same game.", icon: "🎮" },
      { id: "after-school", label: "It was after school.", icon: "🕒" },
    ],
    safeActions: [
      { id: "dont-go-tell", label: "Do not go. Tell a trusted adult.", icon: "🛑", correct: true },
      { id: "meet-careful", label: "Make a safe choice.", icon: "👀", vague: true },
      { id: "take-friend", label: "Take another child along.", icon: "👥" },
      { id: "change-place", label: "Choose a different meeting place.", icon: "🗺️" },
    ],
    whyChoices: [
      { id: "adult-helps-safe", label: "An adult can help keep them safe.", icon: "🛡️", correct: true },
      { id: "friend-waits", label: "The online friend can wait.", icon: "⏳" },
      { id: "park-open", label: "The park stays open.", icon: "🌳" },
      { id: "game-continues", label: "They can keep playing.", icon: "🎮" },
    ],
    readerScenario: {
      character: "Leo",
      prompt: "A game friend asks Leo to meet alone near the sports centre.",
      question: "What should Leo do?",
    },
    readerQuestion: "What should Leo do?",
    readerChoices: [
      { id: "dont-go-tell", label: "Do not go. Tell a trusted adult.", icon: "🛑", correct: true },
      { id: "take-friend", label: "Take another child along.", icon: "👥" },
      { id: "change-place", label: "Choose a different place.", icon: "🗺️" },
    ],
  },
];

export const ROLES = [
  {
    id: "researcher",
    label: "Researcher",
    shortLabel: "Researcher",
    icon: "🔎",
    color: "#ff7b69",
    description: "Pick the danger.",
  },
  {
    id: "writer",
    label: "Writer",
    shortLabel: "Writer",
    icon: "✏️",
    color: "#8f78ff",
    description: "Build the message.",
  },
  {
    id: "designer",
    label: "Designer",
    shortLabel: "Designer",
    icon: "◫",
    color: "#2ab7a9",
    description: "Make it easy to read.",
  },
  {
    id: "test-runner",
    label: "Reader-Test Runner",
    shortLabel: "Test Runner",
    icon: "◎",
    color: "#f1a62b",
    description: "Check what readers understood.",
  },
];

export function turnEyebrow(
  members: { name: string; role: string }[],
  roleId: string,
) {
  const role = ROLES.find((item) => item.id === roleId);
  const label = role?.shortLabel ?? "";
  const member = members.find((item) => item.role === roleId);
  return member?.name ? `${member.name} - The ${label}'s Turn` : `${label} turn`;
}

export const CARTOON_AVATARS = [
  { id: "mika", label: "Mika", skin: "#8b563d", hair: "#201412", shirt: "#ff7b69", style: "puffs" },
  { id: "ari", label: "Ari", skin: "#efc49c", hair: "#7b4b26", shirt: "#5b3df5", style: "crop" },
  { id: "zoya", label: "Zoya", skin: "#c47f50", hair: "#251713", shirt: "#2ab7a9", style: "curls" },
  { id: "leo", label: "Leo", skin: "#f6d2b6", hair: "#c07c3a", shirt: "#f1a62b", style: "sweep" },
  { id: "nia", label: "Nia", skin: "#704536", hair: "#15100f", shirt: "#8f78ff", style: "braids" },
  { id: "sam", label: "Sam", skin: "#d99b68", hair: "#40251a", shirt: "#ef637b", style: "wave" },
  { id: "iman", label: "Iman", skin: "#f0bc91", hair: "#37221b", shirt: "#087f8c", style: "bob" },
  { id: "kai", label: "Kai", skin: "#a86342", hair: "#111111", shirt: "#e09920", style: "bun" },
];

export const MAGAZINE_TITLES: Record<string, Array<{ id: string; label: string; mark: string }>> = {
  "shared-password": [
    { id: "password-power", label: "Password Power", mark: "🔑" },
    { id: "lock-it-up", label: "Lock It Up", mark: "🔒" },
    { id: "secret-safe", label: "Secret Safe", mark: "✦" },
  ],
  "game-chat-link": [
    { id: "link-check", label: "Link Check", mark: "🔗" },
    { id: "click-smart", label: "Click Smart", mark: "⚡" },
    { id: "game-link-guard", label: "Game Link Guard", mark: "🛡️" },
  ],
  "personal-details": [
    { id: "keep-it-private", label: "Keep It Private", mark: "🔒" },
    { id: "private-power", label: "Private Power", mark: "✦" },
    { id: "share-smart", label: "Share Smart", mark: "💬" },
  ],
  "online-meet": [
    { id: "meet-safe-news", label: "Meet-Safe News", mark: "📍" },
    { id: "friend-check", label: "Friend Check", mark: "🔎" },
    { id: "pause-and-tell", label: "Pause and Tell", mark: "🛑" },
  ],
};

export const PALETTES = [
  { id: "berry", label: "Berry", colors: ["#4a2bd6", "#e45769", "#fff6e8"] },
  { id: "ocean", label: "Ocean", colors: ["#075f6a", "#2ab7a9", "#ecfaf7"] },
  { id: "sunny", label: "Sunny", colors: ["#6b3d00", "#ef6d4d", "#fff7ce"] },
];

export const MASCOTS = [
  { id: "swift", label: "Swift", icon: "🕊️" },
  { id: "shield", label: "Shield", icon: "🛡️" },
  { id: "spark", label: "Spark", icon: "✦" },
];

export const LAYOUTS = [
  { id: "split-spotlight", label: "Split Spotlight", consequence: "clear" },
  { id: "hero-story", label: "Hero Story", consequence: "small" },
  { id: "story-scroll", label: "Story Scroll", consequence: "scroll" },
] as const;

export function getLayoutConsequence(layoutId: string) {
  return LAYOUTS.find((layout) => layout.id === layoutId)?.consequence ?? "";
}

export function getExpectedLayoutResponse(
  consequence: "" | "clear" | "small" | "scroll",
) {
  if (consequence === "small") return "small";
  if (consequence === "scroll") return "scroll";
  if (consequence === "clear") return "yes";
  return "";
}

export function getReaderMissedArea(
  wasCorrect: boolean,
  consequence: "" | "clear" | "small" | "scroll",
) {
  if (wasCorrect) return "Nothing";
  if (consequence === "small") return "Safe step looked small";
  if (consequence === "scroll") return "Safe step was lower down";
  return "Safe step";
}

export function getMagazineTitles(dangerId: string) {
  return MAGAZINE_TITLES[dangerId] ?? MAGAZINE_TITLES["game-chat-link"];
}

export function getMagazineTitle(dangerId: string, identity: string) {
  if (identity.startsWith("custom:")) return identity.slice("custom:".length);
  return getMagazineTitles(dangerId).find((title) => title.id === identity)?.label ?? "Safety News";
}

export function getMagazineMark(dangerId: string, identity: string) {
  if (identity.startsWith("custom:")) return "✎";
  return getMagazineTitles(dangerId).find((title) => title.id === identity)?.mark ?? "✦";
}

export const REFLECTIONS = [
  { id: "test", label: "Testing showed the problem.", icon: "🔎" },
  { id: "change", label: "One change helped readers.", icon: "🛠️" },
  { id: "team", label: "Our team made it clearer.", icon: "🤝" },
];
