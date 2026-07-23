export const STAGES = [
  { id: "intro", label: "Start" },
  { id: "team", label: "Team" },
  { id: "danger", label: "Danger" },
  { id: "message", label: "Message" },
  { id: "identity", label: "Style" },
  { id: "publish", label: "Publish" },
  { id: "handoff", label: "Pass" },
  { id: "reader", label: "Read" },
  { id: "evidence", label: "Clues" },
  { id: "diagnose", label: "Find" },
  { id: "fix", label: "Fix" },
  { id: "retest", label: "Test again" },
  { id: "reflect", label: "Think" },
  { id: "cosign", label: "Sign" },
  { id: "complete", label: "Done" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
