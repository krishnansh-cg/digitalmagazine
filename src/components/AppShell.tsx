"use client";

import { useState, type ReactNode } from "react";
import { STAGES } from "@/src/config/stages";
import { ROLES } from "@/src/data/missionData";
import { useGame } from "@/src/game/gameState";

export function TopBar({ onReset }: { onReset: () => void }) {
  return (
    <header className="top-bar">
      <div className="brand-lockup">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span>Digital Magazine Mission</span>
      </div>
      <button className="reset-link" onClick={onReset} aria-label="Reset mission">
        ↻ <span>Reset</span>
      </button>
    </header>
  );
}

export function TeamStrip() {
  const { state } = useGame();
  if (state.currentStage === "intro") return null;
  return (
    <div className="team-strip" aria-label="Your team">
      <strong>{state.teamName || "Your team"}</strong>
      <div className="team-people">
        {state.teamMembers.map((member, index) => {
          const role = ROLES.find((item) => item.id === member.role);
          return (
            <span className="team-person" key={member.role} title={role?.label}>
              <span>{member.avatar}</span>
              <span>{member.name || `Player ${index + 1}`}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function StageProgress() {
  const { state } = useGame();
  const activeIndex = STAGES.findIndex((stage) => stage.id === state.currentStage);
  if (state.currentStage === "intro") return null;
  return (
    <nav className="stage-progress" aria-label="Mission progress">
      <div className="progress-rail" aria-hidden="true">
        <span style={{ width: `${(activeIndex / (STAGES.length - 1)) * 100}%` }} />
      </div>
      {STAGES.map((stage, index) => (
        <span
          key={stage.id}
          className={`progress-dot ${index === activeIndex ? "is-active" : ""} ${index < activeIndex ? "is-done" : ""}`}
          aria-current={index === activeIndex ? "step" : undefined}
          title={stage.label}
        >
          {index < activeIndex ? "✓" : index + 1}
        </span>
      ))}
    </nav>
  );
}

export function ScreenTransition({ stage, children }: { stage: string; children: ReactNode }) {
  return (
    <div className="screen-transition" key={stage}>
      {children}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { dispatch } = useGame();
  const [showReset, setShowReset] = useState(false);

  return (
    <main className="app-shell">
      <TopBar onReset={() => setShowReset(true)} />
      <TeamStrip />
      <StageProgress />
      <div className="screen-frame">{children}</div>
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
