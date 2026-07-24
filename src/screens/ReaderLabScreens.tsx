"use client";

import { MemberAvatar } from "@/src/components/CartoonAvatar";
import { ChromebookPreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import { ReaderEvidenceCards } from "@/src/components/ReaderEvidenceCards";
import type { Choice } from "@/src/data/missionData";
import type {
  ReaderEase,
} from "@/src/game/types";
import { useMission } from "@/src/hooks/useMission";
import { FadeSwap, StageIntro } from "@/src/components/Motion";

const READER_EASE: Array<{
  id: Exclude<ReaderEase, "">;
  label: string;
  icon: string;
}> = [
  { id: "yes", label: "Yes", icon: "✓" },
  { id: "confusing", label: "A bit confusing", icon: "?" },
  { id: "unsure", label: "Not sure", icon: "…" },
];

const READER_REASONS = [
  { id: "easy-find", label: "Easy to find", icon: "👀" },
  { id: "words-unclear", label: "No clear step", icon: "💬" },
  { id: "example-different", label: "Story felt different", icon: "🔄" },
  { id: "hard-find", label: "Hard to find", icon: "🔎" },
  { id: "own", label: "Our own reason", icon: "✎" },
];

const OWN_REASON_PREFIX = "own:";
const OWN_REASON_LIMIT = 28;

export function ReaderHandoffScreen() {
  const { state, dispatch } = useMission();
  const currentReader = state.readerTeamMembers[state.readerCheckIndex];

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
        <div className="partner-side">
          <span className="handoff-reader-avatar" aria-hidden="true">
            {currentReader ? <MemberAvatar member={currentReader} size="small" /> : "👀"}
          </span>
          <b>{currentReader?.name || "Reader Team"}</b>
          <small>
            Reader {state.readerCheckIndex + 1} of {state.readerTeamSize}
          </small>
        </div>
      </div>
    </ReaderScreenFrame>
  );
}

export function ReaderLabScreen() {
  const { state, danger, dispatch } = useMission();
  const currentReader = state.readerTeamMembers[state.readerCheckIndex];
  const readerEyebrow = currentReader?.name
    ? `${currentReader.name} · Reader ${state.readerCheckIndex + 1} of ${state.readerTeamSize}`
    : "Reader Mode";

  if (state.readerPhase === "magazine") {
    return (
      <ReaderScreenFrame
        eyebrow={readerEyebrow}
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
        eyebrow={readerEyebrow}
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
      eyebrow={readerEyebrow}
      title="Was it easy?"
      instruction="Could you use the safe step?"
      className="reader-feedback-screen"
      footer={
        <PrimaryButton
          disabled={!feedbackReady}
          onClick={() => dispatch({ type: "SUBMIT_READER" })}
        >
          SEND NOTES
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
              aria-pressed={state.readerEase === option.id}
            >
              <span aria-hidden="true">{option.icon}</span>
              <b>{option.label}</b>
              <i className="selection-mark" aria-hidden="true">✓</i>
            </button>
          ))}
        </div>

        {state.readerEase ? (
          <section className="reader-reason-panel">
            <h2>How was the clue?</h2>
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
                    aria-pressed={active}
                  >
                    <span aria-hidden="true">{reason.icon}</span>
                    {reason.label}
                    <i className="selection-mark" aria-hidden="true">✓</i>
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
      title="Reader notes"
      instruction="Pass the Chromebook back."
      className="reader-evidence-screen"
      footer={
        <PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })}>
          BACK TO TEAM
        </PrimaryButton>
      }
    >
      <ReaderEvidenceCards cards={cards} />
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
    <FadeSwap swapKey={className} className="screen-swap">
      <section className={`game-screen reader-mode-screen ${className}`}>
        <StageIntro eyebrow={eyebrow} title={title} instruction={instruction} />
        <div className="screen-content">{children}</div>
        <footer className="screen-footer">{footer}</footer>
      </section>
    </FadeSwap>
  );
}
