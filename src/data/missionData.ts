export type Choice = {
  id: string;
  label: string;
  icon?: string;
  correct?: boolean;
};

export type Danger = {
  id: string;
  title: string;
  scene: string;
  icon: string;
  color: string;
  reasons: Choice[];
  unsafeParts: Choice[];
  safeActions: Choice[];
  whyChoices: Choice[];
  readerQuestion: string;
  readerChoices: Choice[];
};

export const DANGERS: Danger[] = [
  {
    id: "prize-link",
    title: "Prize link",
    scene: "A pop-up promises Sam a free game.",
    icon: "🎁",
    color: "#ff7b69",
    reasons: [
      { id: "too-good", label: "It feels too good." },
      { id: "asks-click", label: "It asks for a click." },
      { id: "rushes", label: "It says “Hurry!”" },
    ],
    unsafeParts: [
      { id: "tap-link", label: "Tap the prize link." },
      { id: "tell-friend", label: "Show a friend." },
      { id: "close-popup", label: "Close the pop-up." },
    ],
    safeActions: [
      { id: "ask-adult", label: "Stop and ask an adult." },
      { id: "tap-fast", label: "Tap it quickly." },
      { id: "share-link", label: "Send it to friends." },
    ],
    whyChoices: [
      { id: "check-first", label: "They can check it first." },
      { id: "win-prize", label: "You may win a prize." },
      { id: "go-faster", label: "It makes games faster." },
    ],
    readerQuestion: "What should Sam do?",
    readerChoices: [
      { id: "ask-adult", label: "Stop and ask an adult.", icon: "🛑", correct: true },
      { id: "tap-fast", label: "Tap the prize link.", icon: "👆" },
      { id: "share-link", label: "Send it to a friend.", icon: "📨" },
    ],
  },
  {
    id: "photo-request",
    title: "Photo ask",
    scene: "A game player asks Mia for a photo.",
    icon: "📸",
    color: "#8f78ff",
    reasons: [
      { id: "stranger", label: "Mia does not know them." },
      { id: "private", label: "Photos can be private." },
      { id: "pressure", label: "They keep asking." },
    ],
    unsafeParts: [
      { id: "send-photo", label: "Send the photo." },
      { id: "keep-chatting", label: "Keep chatting." },
      { id: "leave-game", label: "Leave the chat." },
    ],
    safeActions: [
      { id: "tell-adult", label: "Leave and tell an adult." },
      { id: "send-photo", label: "Send one photo." },
      { id: "ask-name", label: "Ask their real name." },
    ],
    whyChoices: [
      { id: "stay-private", label: "It keeps Mia private." },
      { id: "make-friend", label: "It makes a new friend." },
      { id: "win-game", label: "It helps Mia win." },
    ],
    readerQuestion: "What should Mia do?",
    readerChoices: [
      { id: "tell-adult", label: "Leave and tell an adult.", icon: "🚪", correct: true },
      { id: "send-photo", label: "Send one photo.", icon: "📷" },
      { id: "ask-name", label: "Ask their real name.", icon: "❓" },
    ],
  },
  {
    id: "mean-message",
    title: "Mean message",
    scene: "A class chat sends Jay a mean post.",
    icon: "💬",
    color: "#2ab7a9",
    reasons: [
      { id: "hurts", label: "It can hurt Jay." },
      { id: "spreads", label: "It may spread." },
      { id: "not-kind", label: "It is not kind." },
    ],
    unsafeParts: [
      { id: "reply-mean", label: "Reply with a mean post." },
      { id: "show-adult", label: "Show a trusted adult." },
      { id: "save-proof", label: "Save the message." },
    ],
    safeActions: [
      { id: "save-tell", label: "Save it and tell an adult." },
      { id: "reply-mean", label: "Send a mean reply." },
      { id: "share-class", label: "Share it with everyone." },
    ],
    whyChoices: [
      { id: "get-help", label: "Jay can get help." },
      { id: "get-even", label: "Jay can get even." },
      { id: "more-laughs", label: "More people may laugh." },
    ],
    readerQuestion: "What should Jay do?",
    readerChoices: [
      { id: "save-tell", label: "Save it and tell an adult.", icon: "🙋", correct: true },
      { id: "reply-mean", label: "Send a mean reply.", icon: "😠" },
      { id: "share-class", label: "Share it with everyone.", icon: "📣" },
    ],
  },
  {
    id: "password-ask",
    title: "Password ask",
    scene: "A friend asks Lee for a password.",
    icon: "🔑",
    color: "#f1a62b",
    reasons: [
      { id: "secret", label: "Passwords stay secret." },
      { id: "account", label: "It protects Lee’s account." },
      { id: "not-share", label: "Friends do not need it." },
    ],
    unsafeParts: [
      { id: "share-pass", label: "Tell the password." },
      { id: "say-no", label: "Say no." },
      { id: "ask-adult-pass", label: "Ask an adult." },
    ],
    safeActions: [
      { id: "keep-secret", label: "Keep it secret. Ask an adult." },
      { id: "share-pass", label: "Share it once." },
      { id: "write-pass", label: "Post it in the chat." },
    ],
    whyChoices: [
      { id: "protect-account", label: "It protects Lee’s account." },
      { id: "help-friend", label: "It helps a friend play." },
      { id: "easy-login", label: "Everyone can log in." },
    ],
    readerQuestion: "What should Lee do?",
    readerChoices: [
      { id: "keep-secret", label: "Keep it secret. Ask an adult.", icon: "🤫", correct: true },
      { id: "share-pass", label: "Share it once.", icon: "🗣️" },
      { id: "write-pass", label: "Post it in the chat.", icon: "⌨️" },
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

export const IDENTITIES = [
  { id: "spark", label: "Safety Spark", mark: "✦" },
  { id: "zoom", label: "Zoom Zine", mark: "⚡" },
  { id: "crew", label: "Smart Crew", mark: "◆" },
];

export const PALETTES = [
  { id: "berry", label: "Berry", colors: ["#5b3df5", "#ff7b69", "#fff3dd"] },
  { id: "ocean", label: "Ocean", colors: ["#087f8c", "#4cc9b0", "#e9fbf7"] },
  { id: "sunny", label: "Sunny", colors: ["#f0a51a", "#f65c78", "#fff5c8"] },
];

export const MASCOTS = [
  { id: "swift", label: "Swifty", icon: "🕊️" },
  { id: "shield", label: "Shield", icon: "🛡️" },
  { id: "star", label: "Star", icon: "⭐" },
];

export const LAYOUTS = [
  { id: "steps", label: "Big steps" },
  { id: "story", label: "Story first" },
  { id: "split", label: "Side by side" },
];

export const REFLECTIONS = [
  { id: "test", label: "Testing showed the problem.", icon: "🔎" },
  { id: "change", label: "One change helped readers.", icon: "🛠️" },
  { id: "team", label: "Our team made it clearer.", icon: "🤝" },
];
