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

/**
 * The 8 mission phases shown in the top progress bar,
 * matching the Screen Flow Overview reference sheet.
 * Each phase groups one or more of the fine-grained STAGES.
 */
export const PHASES = [
  { label: "Brief", stages: ["team"] },
  { label: "Danger", stages: ["danger"] },
  { label: "Build", stages: ["message"] },
  { label: "Design", stages: ["identity", "publish"] },
  { label: "Test", stages: ["handoff", "reader"] },
  { label: "Diagnose", stages: ["evidence", "diagnose"] },
  { label: "Revise", stages: ["fix", "retest"] },
  { label: "Reflect", stages: ["reflect", "cosign", "complete"] },
] as const;

export function phaseIndexForStage(stage: StageId): number {
  const idx = PHASES.findIndex((phase) =>
    (phase.stages as readonly string[]).includes(stage),
  );
  return idx === -1 ? 0 : idx;
}
