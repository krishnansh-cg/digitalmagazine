"use client";

import { useState, type ReactNode } from "react";
import { PHASES, STAGES, phaseIndexForStage } from "@/src/config/stages";
import { ROLES } from "@/src/data/missionData";
import { useGame } from "@/src/game/gameContext";
import { MemberAvatar } from "@/src/components/CartoonAvatar";
import { RoleIcon, StageBackdrop } from "@/src/components/MissionArt";
import { RoleFocus } from "@/src/components/Motion";

export function TopBar({ onReset }: { onReset: () => void }) {
  const { state } = useGame();
  const showProgress = state.currentStage !== "intro";
  const activeIndex = phaseIndexForStage(state.currentStage);
  const activePhase = PHASES[activeIndex];

  return (
    <header className="top-bar">
      {showProgress ? (
        <nav className="top-progress" aria-label="Mission progress">
          <span className="top-progress-count">
            Step {activeIndex + 1}/{PHASES.length} <strong>{activePhase.label}</strong>
          </span>
          <ol className="top-progress-dots">
            <span
              className="progress-rail"
              aria-hidden="true"
              style={{
                "--progress-scale": activeIndex / (PHASES.length - 1),
              } as React.CSSProperties}
            >
              <span />
            </span>
            {PHASES.map((phase, index) => (
              <li
                key={phase.label}
                className={`phase-step ${index === activeIndex ? "is-active" : ""} ${index < activeIndex ? "is-done" : ""}`}
                aria-current={index === activeIndex ? "step" : undefined}
                title={phase.label}
              >
                <span className="phase-dot">{index < activeIndex ? "✓" : index + 1}</span>
              </li>
            ))}
          </ol>
        </nav>
      ) : (
        <span />
      )}
      <button className="reset-link" onClick={onReset} aria-label="Reset mission">
        ↻
      </button>
    </header>
  );
}

export function TeamStrip() {
  const { state } = useGame();
  if (state.currentStage === "intro") return null;
  const stageRoleMap: Record<string, string> = {
    danger: "researcher",
    message: "writer",
    identity: "designer",
    publish: "designer",
    diagnose: "test-runner",
    fix: "test-runner",
    retest: "test-runner",
  };
  const activeRole =
    state.currentStage === "team" && state.teamSetupPhase === "members"
      ? ROLES[state.teamSetupIndex]?.id
      : stageRoleMap[state.currentStage];
  return (
    <div className="team-strip" aria-label="Your team">
      <strong>{state.teamName || "Your team"}</strong>
      <div className="team-people">
        {state.teamMembers.map((member, index) => {
          const role = ROLES.find((item) => item.id === member.role);
          const active = role?.id === activeRole;
          return (
            <RoleFocus
              active={active}
              className={`team-person ${member.confirmed ? "is-confirmed" : "is-waiting"} ${active ? "is-role-active" : ""}`}
              key={member.role}
              title={role?.label}
              style={{ "--role-color": role?.color } as React.CSSProperties}
            >
              <span className="strip-avatar">
                {member.confirmed ? (
                  <MemberAvatar member={member} size="small" />
                ) : (
                  <RoleIcon roleId={member.role} />
                )}
              </span>
              <span className="strip-name">{member.name || `Player ${index + 1}`}</span>
              {active && state.currentStage !== "team" ? (
                <small>{role?.shortLabel}</small>
              ) : null}
            </RoleFocus>
          );
        })}
      </div>
    </div>
  );
}

function DevStageJumper() {
  const { state, dispatch } = useGame();
  if (process.env.NODE_ENV === "production") return null;
  return (
    <label className="dev-stage-jumper" title="Dev only: jump to any screen">
      <span>Dev jump</span>
      <select
        value={state.currentStage}
        onChange={(event) =>
          dispatch({ type: "GO_STAGE", stage: event.target.value as typeof state.currentStage })
        }
      >
        {STAGES.map((stage) => (
          <option key={stage.id} value={stage.id}>
            {stage.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, dispatch } = useGame();
  const [showReset, setShowReset] = useState(false);

  return (
    <main className="app-shell">
      <StageBackdrop stage={state.currentStage} />
      <TopBar onReset={() => setShowReset(true)} />
      <TeamStrip />
      <div className="screen-frame">{children}</div>
      <DevStageJumper />
      {showReset ? (
        <div className="modal-backdrop" role="presentation">
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
            <div className="modal-icon" aria-hidden="true">↻</div>
            <h2 id="reset-title">Start over?</h2>
            <p>This clears your mission.</p>
            <div className="modal-actions">
              <button className="secondary-button" onClick={() => setShowReset(false)}>Keep playing</button>
              <button
                className="danger-button"
                data-testid="confirm-reset"
                onClick={() => {
                  dispatch({ type: "RESET" });
                  setShowReset(false);
                }}
              >
                Start over
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
