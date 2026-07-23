"use client";

import { ChromebookPreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import type { Choice } from "@/src/data/missionData";
import type {
  ReaderEase,
  ReaderEvidenceCard,
} from "@/src/game/types";
import { useMission } from "@/src/hooks/useMission";

const READER_EASE: Array<{
  id: Exclude<ReaderEase, "">;
  label: string;
  icon: string;
}> = [
  { id: "yes", label: "Yes", icon: "✓" },
  { id: "confusing", label: "A little confusing", icon: "?" },
  { id: "unsure", label: "We were not sure", icon: "…" },
];

const READER_REASONS = [
  { id: "easy-find", label: "The safe step was easy to find", icon: "👀" },
  { id: "words-unclear", label: "The words did not say what to do", icon: "💬" },
  { id: "example-different", label: "The new example felt different", icon: "🔄" },
  { id: "hard-find", label: "The safe step was hard to find", icon: "🔎" },
  { id: "own", label: "Our own reason", icon: "✎" },
];

const OWN_REASON_PREFIX = "own:";
const OWN_REASON_LIMIT = 28;

export function ReaderHandoffScreen() {
  const { dispatch } = useMission();

  return (
    <ReaderScreenFrame
      eyebrow="Creator Mode → Reader Mode"
      title="Pass the Chromebook."
      instruction="Reader Team: Read the page."
      className="reader-handoff-screen"
      footer={
        <PrimaryButton
          onClick={() => dispatch({ type: "START_READER" })}
          icon="👀"
        >
          WE ARE READY
        </PrimaryButton>
      }
    >
      <div className="reader-handoff-stage">
        <div className="creator-side" aria-hidden="true">
          <span>✏️</span>
          <span>◫</span>
          <b>Creator Team</b>
        </div>
        <div className="closed-chromebook" aria-label="Pass the Chromebook">
          <span>S</span>
        </div>
        <div className="handoff-motion" aria-hidden="true">→</div>
        <div className="partner-side" aria-hidden="true">
          <div><span>🧒🏾</span><span>👧🏻</span><span>🧑🏽</span></div>
          <b>Reader Team</b>
        </div>
      </div>
    </ReaderScreenFrame>
  );
}

export function ReaderLabScreen() {
  const { state, danger, dispatch } = useMission();

  if (state.readerPhase === "magazine") {
    return (
      <ReaderScreenFrame
        eyebrow="Reader Mode"
        title="Read the page."
        instruction="Find the safe step."
        className="reader-magazine-screen"
        footer={
          <PrimaryButton
            onClick={() =>
              dispatch({ type: "SET_READER_PHASE", phase: "challenge" })
            }
          >
            WE READ IT
          </PrimaryButton>
        }
      >
        <div className="reader-magazine-view">
          <ChromebookPreview state={state} />
          <span className="reader-looking" aria-hidden="true">👀</span>
        </div>
      </ReaderScreenFrame>
    );
  }

  if (state.readerPhase === "challenge") {
    const selected = danger.readerChoices.find(
      (choice) => choice.id === state.readerResponse,
    );
    return (
      <ReaderScreenFrame
        eyebrow="New situation"
        title={danger.readerScenario.question}
        instruction="Pick one action."
        className="reader-challenge-screen"
        footer={
          <PrimaryButton
            disabled={!selected}
            onClick={() =>
              dispatch({ type: "SET_READER_PHASE", phase: "feedback" })
            }
          >
            NEXT
          </PrimaryButton>
        }
      >
        <div className="transfer-challenge">
          <article className="transfer-scenario">
            <span aria-hidden="true">{danger.icon}</span>
            <small>Try this one</small>
            <p>{danger.readerScenario.prompt}</p>
          </article>
          <ReaderChoiceGrid
            choices={danger.readerChoices}
            value={state.readerResponse}
            onChange={(value) =>
              dispatch({
                type: "SET_FIELD",
                field: "readerResponse",
                value,
              })
            }
          />
        </div>
      </ReaderScreenFrame>
    );
  }

  const ownReason = state.readerReason.startsWith(OWN_REASON_PREFIX)
    ? state.readerReason.slice(OWN_REASON_PREFIX.length)
    : "";
  const feedbackReady = Boolean(state.readerEase && state.readerReason);

  return (
    <ReaderScreenFrame
      eyebrow="Reader check"
      title="Was the safe step easy to use?"
      instruction="Pick one."
      className="reader-feedback-screen"
      footer={
        <PrimaryButton
          disabled={!feedbackReady}
          onClick={() => dispatch({ type: "SUBMIT_READER" })}
        >
          SEND READER NOTES
        </PrimaryButton>
      }
    >
      <div className="reader-feedback">
        <div className="reader-ease-options">
          {READER_EASE.map((option) => (
            <button
              key={option.id}
              className={state.readerEase === option.id ? "is-selected" : ""}
              onClick={() =>
                dispatch({
                  type: "SET_FIELD",
                  field: "readerEase",
                  value: option.id,
                })
              }
            >
              <span aria-hidden="true">{option.icon}</span>
              <b>{option.label}</b>
            </button>
          ))}
        </div>

        {state.readerEase ? (
          <section className="reader-reason-panel">
            <h2>What made it clear or unclear?</h2>
            <div className="reader-reason-options">
              {READER_REASONS.map((reason) => {
                const active =
                  reason.id === "own"
                    ? state.readerReason.startsWith(OWN_REASON_PREFIX)
                    : state.readerReason === reason.id;
                return (
                  <button
                    key={reason.id}
                    className={active ? "is-selected" : ""}
                    onClick={() =>
                      dispatch({
                        type: "SET_FIELD",
                        field: "readerReason",
                        value:
                          reason.id === "own"
                            ? OWN_REASON_PREFIX
                            : reason.id,
                      })
                    }
                  >
                    <span aria-hidden="true">{reason.icon}</span>
                    {reason.label}
                  </button>
                );
              })}
            </div>
            {state.readerReason.startsWith(OWN_REASON_PREFIX) ? (
              <label className="reader-own-reason">
                <span>Our reason</span>
                <input
                  value={ownReason}
                  maxLength={OWN_REASON_LIMIT}
                  onChange={(event) =>
                    dispatch({
                      type: "SET_FIELD",
                      field: "readerReason",
                      value: `${OWN_REASON_PREFIX}${event.target.value.slice(
                        0,
                        OWN_REASON_LIMIT,
                      )}`,
                    })
                  }
                  placeholder="Short note (optional)"
                  autoFocus
                />
                <small>{ownReason.length}/{OWN_REASON_LIMIT}</small>
              </label>
            ) : null}
          </section>
        ) : null}
      </div>
    </ReaderScreenFrame>
  );
}

export function ReaderEvidenceScreen() {
  const { state, dispatch } = useMission();
  const cards = state.readerEvidence?.cards ?? [];

  return (
    <ReaderScreenFrame
      eyebrow="Reader notes"
      title="Pass it back."
      instruction="Reader notes are ready."
      className="reader-evidence-screen"
      footer={
        <PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })}>
          BACK TO THE TEAM
        </PrimaryButton>
      }
    >
      <div className="reader-evidence-cards">
        {cards.map((card, index) => (
          <ReaderEvidenceCardView
            card={card}
            key={`${card.avatar}-${index}`}
          />
        ))}
      </div>
    </ReaderScreenFrame>
  );
}

function ReaderChoiceGrid({
  choices,
  value,
  onChange,
}: {
  choices: Choice[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="reader-action-options">
      {choices.map((choice) => (
        <button
          key={choice.id}
          className={value === choice.id ? "is-selected" : ""}
          onClick={() => onChange(choice.id)}
          aria-pressed={value === choice.id}
        >
          <span aria-hidden="true">{choice.icon}</span>
          <b>{choice.label}</b>
          <i aria-hidden="true">✓</i>
        </button>
      ))}
    </div>
  );
}

function ReaderEvidenceCardView({ card }: { card: ReaderEvidenceCard }) {
  const statusClass =
    card.status === "Got it"
      ? "is-got-it"
      : card.status === "Almost"
        ? "is-almost"
        : "is-missed";
  return (
    <article className={`reader-evidence-card ${statusClass}`}>
      <div className="reader-card-top">
        <span className="evidence-avatar" aria-hidden="true">{card.avatar}</span>
        <b>{card.status}</b>
      </div>
      <small>Picked</small>
      <strong>{card.choiceLabel}</strong>
      <p>{card.reason}</p>
    </article>
  );
}

function ReaderScreenFrame({
  eyebrow,
  title,
  instruction,
  children,
  footer,
  className,
}: {
  eyebrow: string;
  title: string;
  instruction: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  className: string;
}) {
  return (
    <section className={`game-screen reader-mode-screen ${className}`}>
      <header className="screen-heading">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{instruction}</p>
      </header>
      <div className="screen-content">{children}</div>
      <footer className="screen-footer">{footer}</footer>
    </section>
  );
}
