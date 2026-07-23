import type { Choice } from "@/src/data/missionData";

export type RevisionContent = {
  wordFixes: Choice[];
  exampleFixes: Choice[];
};

export const REVISION_CONTENT: Record<string, RevisionContent> = {
  "shared-password": {
    wordFixes: [
      { id: "password-fix-1", label: "Change it with adult help.", icon: "🔁" },
      { id: "password-fix-2", label: "Tell an adult. Change the password.", icon: "🙋" },
      { id: "password-fix-3", label: "Stop using it. Ask an adult.", icon: "🛑" },
    ],
    exampleFixes: [
      { id: "password-example-1", label: "A child shares a password. Someone uses the account.", icon: "🔑" },
      { id: "password-example-2", label: "A login is shared. The account changes later.", icon: "🔓" },
      { id: "password-example-3", label: "Someone asks for a password to help in a game.", icon: "🎮" },
    ],
  },
  "game-chat-link": {
    wordFixes: [
      { id: "link-fix-1", label: "Do not open it. Tell an adult.", icon: "🛑" },
      { id: "link-fix-2", label: "Stop. Show the link to an adult.", icon: "🙋" },
      { id: "link-fix-3", label: "Leave it closed. Ask an adult.", icon: "🔒" },
    ],
    exampleFixes: [
      { id: "link-example-1", label: "A new player sends a prize link and asks for a login.", icon: "🔗" },
      { id: "link-example-2", label: "A message promises a reward if a child opens a link.", icon: "🎁" },
      { id: "link-example-3", label: "Someone shares a surprise link in a game chat.", icon: "💬" },
    ],
  },
  "personal-details": {
    wordFixes: [
      { id: "details-fix-1", label: "Stop replying. Tell a trusted adult.", icon: "🙋" },
      { id: "details-fix-2", label: "Do not share it. Tell an adult.", icon: "🛑" },
      { id: "details-fix-3", label: "Close the chat. Show an adult.", icon: "✋" },
    ],
    exampleFixes: [
      { id: "details-example-1", label: "An online person asks a child for private details.", icon: "💬" },
      { id: "details-example-2", label: "A new app friend asks where a child lives.", icon: "🏠" },
      { id: "details-example-3", label: "Someone in a chat asks for a phone number.", icon: "☎️" },
    ],
  },
  "online-meet": {
    wordFixes: [
      { id: "meet-fix-1", label: "Do not go. Tell a trusted adult.", icon: "🛑" },
      { id: "meet-fix-2", label: "Stop planning. Show an adult.", icon: "✋" },
      { id: "meet-fix-3", label: "Stay home. Ask an adult for help.", icon: "🏠" },
    ],
    exampleFixes: [
      { id: "meet-example-1", label: "An online person asks a child to meet alone.", icon: "📍" },
      { id: "meet-example-2", label: "A game friend suggests meeting without an adult.", icon: "🎮" },
      { id: "meet-example-3", label: "Someone online sends a place and time to meet.", icon: "🗺️" },
    ],
  },
};

export function getRevisionContent(dangerId: string) {
  return REVISION_CONTENT[dangerId] ?? REVISION_CONTENT["game-chat-link"];
}
