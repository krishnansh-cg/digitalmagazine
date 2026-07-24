"use client";

/* eslint-disable @next/next/no-img-element -- Danger art is pre-optimized and locally served. */
import { useMemo, useState } from "react";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import { SwiftyPrompt } from "@/src/components/SwiftyPrompt";
import { DANGERS, turnEyebrow, type Choice, type Danger } from "@/src/data/missionData";
import { useMission } from "@/src/hooks/useMission";
import { ASSET_PATHS, getMissionAsset } from "@/src/assets/assetManifest";

const OWN_REASON_PREFIX = "own:";

export function DangerScreen() {
  const { state, dispatch } = useMission();
  const [openedId, setOpenedId] = useState("");
  const reviewedCount = state.reviewedDangers.length;
  const canPick = reviewedCount >= 2;
  const selected = DANGERS.find((danger) => danger.id === state.selectedDanger);
  const ownReason = state.selectionReason.startsWith(OWN_REASON_PREFIX)
    ? state.selectionReason.slice(OWN_REASON_PREFIX.length)
    : "";
  const reasonReady =
    Boolean(state.selectionReason) &&
    (!state.selectionReason.startsWith(OWN_REASON_PREFIX) || ownReason.trim().length >= 2);

  const openDanger = (dangerId: string) => {
    setOpenedId(dangerId);
    dispatch({ type: "REVIEW_DANGER", dangerId });
  };

  return (
    <section className="game-screen danger-screen">
      <header className="screen-heading">
        <span className="eyebrow">{turnEyebrow(state.teamMembers, "researcher")}</span>
        <h1>Pick a danger</h1>
        <p>{canPick ? "Which one matters most?" : "Open two cards."}</p>
      </header>

      <div className="screen-content">
        <div className="danger-grid">
          {DANGERS.map((danger, index) => {
            const reviewed = state.reviewedDangers.includes(danger.id);
            const isOpen = openedId === danger.id || reviewed;
            const isSelected = state.selectedDanger === danger.id;
            return (
              <article
                key={danger.id}
                className={`danger-card ${isOpen ? "is-open" : ""} ${isSelected ? "is-selected" : ""}`}
                style={{
                  "--danger-color": danger.color,
                  "--danger-order": index,
                } as React.CSSProperties}
                data-testid={`danger-${danger.id}`}
              >
                <button
                  type="button"
                  className="danger-open-button"
                  onClick={() => openDanger(danger.id)}
                  aria-expanded={isOpen}
                >
                  <DangerIllustration danger={danger} />
                  <strong>{danger.title}</strong>
                  {isOpen ? <span>{danger.scene}</span> : null}
                  <i>{isOpen ? "Seen ✓" : "Tap to look"}</i>
                </button>
                {canPick && reviewed ? (
                  <button
                    type="button"
                    className="danger-pick-button"
                    onClick={() => dispatch({ type: "SELECT_DANGER", dangerId: danger.id })}
                    aria-pressed={isSelected}
                  >
                    {isSelected ? "Picked ✓" : "Pick this"}
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>

        {!canPick && reviewedCount === 1 ? (
          <SwiftyPrompt>Look at one more.</SwiftyPrompt>
        ) : null}

        {selected ? (
          <div className="reason-panel">
            <b>Why this one?</b>
            <div className="reason-chips">
              {selected.reasons.map((reason) => {
                const active =
                  reason.id === "own"
                    ? state.selectionReason.startsWith(OWN_REASON_PREFIX)
                    : state.selectionReason === reason.id;
                return (
                  <button
                    key={reason.id}
                    className={active ? "is-selected" : ""}
                    onClick={() =>
                      dispatch({
                        type: "SET_FIELD",
                        field: "selectionReason",
                        value: reason.id === "own" ? OWN_REASON_PREFIX : reason.id,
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
            {state.selectionReason.startsWith(OWN_REASON_PREFIX) ? (
              <label className="own-reason-field">
                <span>Our reason</span>
                <input
                  value={ownReason}
                  onChange={(event) =>
                    dispatch({
                      type: "SET_FIELD",
                      field: "selectionReason",
                      value: `${OWN_REASON_PREFIX}${event.target.value.slice(0, 28)}`,
                    })
                  }
                  placeholder="Short reason"
                  autoFocus
                />
                <small>{ownReason.length}/28</small>
              </label>
            ) : null}
          </div>
        ) : null}
      </div>

      <footer className="screen-footer">
        <PrimaryButton
          disabled={!selected || !reasonReady}
          onClick={() => dispatch({ type: "NEXT_STAGE" })}
        >
          Build the message
        </PrimaryButton>
      </footer>
    </section>
  );
}

function DangerIllustration({ danger }: { danger: Danger }) {
  const source = ASSET_PATHS.dangers[danger.id as keyof typeof ASSET_PATHS.dangers];
  const alt = getMissionAsset(`danger-${danger.id}`)?.alt ?? danger.title;
  return (
    <span className="danger-illustration">
      <img src={source} alt={alt} width="512" height="512" loading="lazy" decoding="async" />
      <i className="danger-art-fallback" aria-hidden="true">{danger.icon}</i>
    </span>
  );
}

type MessageStep = {
  key: "happened" | "unsafe" | "safe" | "why";
  label: string;
  title: string;
  icon: string;
  choices: Choice[];
  value: string;
};

export function MessageScreen() {
  const { state, danger, dispatch } = useMission();
  const steps = useMemo<MessageStep[]>(
    () => [
      {
        key: "happened",
        label: "Happened",
        title: "How do you want your example to begin?",
        icon: "💬",
        choices: danger.scenarios,
        value: state.storyChoices[0] ?? "",
      },
      {
        key: "unsafe",
        label: "Unsafe",
        title: "What is unsafe?",
        icon: "⚠️",
        choices: danger.unsafeParts,
        value: state.unsafePartChoice,
      },
      {
        key: "safe",
        label: "Safe Step",
        title: "What should the child do?",
        icon: "🛑",
        choices: danger.safeActions,
        value: state.safeActionChoice,
      },
      {
        key: "why",
        label: "Why",
        title: "Why does this help?",
        icon: "💡",
        choices: danger.whyChoices,
        value: state.whyItHelpsChoice,
      },
    ],
    [
      danger,
      state.safeActionChoice,
      state.storyChoices,
      state.unsafePartChoice,
      state.whyItHelpsChoice,
    ],
  );
  const firstMissing = steps.findIndex((step) => !step.value);
  const complete = firstMissing === -1;
  const [activeStep, setActiveStep] = useState<number | null>(
    firstMissing === -1 ? null : firstMissing,
  );
  const [returnToReview, setReturnToReview] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [freshStep, setFreshStep] = useState<number | null>(null);
  const currentStep = activeStep === null ? null : steps[activeStep];

  const chosenLabel = (step: MessageStep) =>
    step.choices.find((choice) => choice.id === step.value)?.label ?? "";

  const saveChoice = (choice: Choice) => {
    if (activeStep === null) return;
    if (activeStep > 0 && !choice.correct) {
      setFeedback(
        activeStep === 2 && choice.vague
          ? "What should the child do next?"
          : activeStep === 2
            ? "Pick a safe action."
            : activeStep === 1
              ? "Pick the unsafe part."
              : "Pick why the safe step helps.",
      );
      return;
    }

    if (activeStep === 0) {
      dispatch({ type: "SET_FIELD", field: "storyChoices", value: [choice.id] });
    } else {
      const fields: Array<"unsafePartChoice" | "safeActionChoice" | "whyItHelpsChoice"> = [
        "unsafePartChoice",
        "safeActionChoice",
        "whyItHelpsChoice",
      ];
      dispatch({ type: "SET_FIELD", field: fields[activeStep - 1], value: choice.id });
    }
    setFeedback("");
    setFreshStep(activeStep);
    if (returnToReview || activeStep === steps.length - 1) {
      setActiveStep(null);
      setReturnToReview(false);
    } else {
      setActiveStep(activeStep + 1);
    }
  };

  const editStep = (index: number) => {
    setFeedback("");
    setReturnToReview(true);
    setActiveStep(index);
  };

  return (
    <section className="game-screen message-screen">
      <header className="screen-heading">
        <span className="eyebrow">{turnEyebrow(state.teamMembers, "writer")}</span>
        <h1>{complete && activeStep === null ? "Message ready!" : "Build the message"}</h1>
        <p>{complete && activeStep === null ? "Check your four blocks." : "Pick one block."}</p>
      </header>

      <div className="screen-content">
        <div className={`progressive-builder ${complete && activeStep === null ? "is-reviewing" : ""}`}>
          {currentStep ? (
            <section className="active-message-step" key={currentStep.key}>
              <div className="active-step-heading">
                <span aria-hidden="true">{currentStep.icon}</span>
                <div>
                  <small>Step {(activeStep ?? 0) + 1} of 4</small>
                  <h2>{currentStep.title}</h2>
                </div>
              </div>
              <div className="message-choice-grid">
                {currentStep.choices.map((choice) => (
                  <button
                    key={choice.id}
                    className={currentStep.value === choice.id ? "is-selected" : ""}
                    onClick={() => saveChoice(choice)}
                    aria-pressed={currentStep.value === choice.id}
                  >
                    <span aria-hidden="true">{choice.icon}</span>
                    <b>{choice.label}</b>
                    <i aria-hidden="true">✓</i>
                  </button>
                ))}
              </div>
              {feedback ? <SwiftyPrompt tone="warn">{feedback}</SwiftyPrompt> : null}
            </section>
          ) : (
            <div className="assembled-message">
              <span aria-hidden="true">✓</span>
              <div>
                <h2>Message ready</h2>
                <p>Tap one block to change it.</p>
              </div>
            </div>
          )}

          <aside className="message-chain" aria-label="Safety message chain">
            {steps.map((step, index) => {
              const text = chosenLabel(step);
              return (
                <div className="chain-row" key={step.key}>
                  <button
                    className={`chain-block ${text ? "is-filled" : ""} ${activeStep === index ? "is-active" : ""} ${freshStep === index ? "is-fresh" : ""}`}
                    disabled={!complete || activeStep !== null}
                    onClick={() => editStep(index)}
                    aria-label={text ? `Change ${step.label}` : step.label}
                  >
                    <span aria-hidden="true">{step.icon}</span>
                    <div>
                      <small>{step.label}</small>
                      <b>{text || "Pick a block"}</b>
                    </div>
                    {complete && activeStep === null ? <i>Change</i> : null}
                  </button>
                  {index < steps.length - 1 ? <span className="chain-arrow" aria-hidden="true">↓</span> : null}
                </div>
              );
            })}
          </aside>
        </div>
      </div>

      <footer className="screen-footer">
        <PrimaryButton
          disabled={!complete || activeStep !== null}
          onClick={() => dispatch({ type: "NEXT_STAGE" })}
        >
          Style the magazine
        </PrimaryButton>
      </footer>
    </section>
  );
}
