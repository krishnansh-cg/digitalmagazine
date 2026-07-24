"use client";

import { PrimaryButton } from "@/src/components/PrimaryButton";
import { ReaderEvidenceCards } from "@/src/components/ReaderEvidenceCards";
import { SwiftyPrompt } from "@/src/components/SwiftyPrompt";
import { LAYOUTS, turnEyebrow } from "@/src/data/missionData";
import { getRevisionContent } from "@/src/data/revisionData";
import { isDiagnosisSupported } from "@/src/game/readerEvidence";
import type {
  ReaderProblem,
  RevisionArea,
} from "@/src/game/types";
import { useMission } from "@/src/hooks/useMission";
import { FadeSwap, StageIntro } from "@/src/components/Motion";

const DIAGNOSES: Array<{
  id: Exclude<ReaderProblem, "worked">;
  label: string;
  description: string;
  icon: string;
  color: string;
}> = [
  {
    id: "words-problem",
    label: "Words",
    description: "No clear step.",
    icon: "💬",
    color: "#8f78ff",
  },
  {
    id: "example-problem",
    label: "Example",
    description: "Fit only one story.",
    icon: "🔄",
    color: "#f1a62b",
  },
  {
    id: "layout-problem",
    label: "Layout",
    description: "Safe step was hidden.",
    icon: "◫",
    color: "#2ab7a9",
  },
];

const POSITION_OPTIONS = [
  { id: "side", label: "Beside story", icon: "◫" },
  { id: "top", label: "Top of page", icon: "⬆" },
] as const;

const SIZE_OPTIONS = [
  { id: "large", label: "Large", icon: "▰" },
  { id: "extra-large", label: "Extra large", icon: "⬛" },
] as const;

export function DiagnoseScreen() {
  const { state, danger, dispatch } = useMission();
  const evidence = state.readerEvidence;
  const lastAttempt =
    state.diagnosisAttempts[state.diagnosisAttempts.length - 1] ?? "";
  const unsupportedAttempts = state.diagnosisAttempts.filter((attempt) =>
    attempt.endsWith("|no"),
  ).length;
  const hintReady =
    unsupportedAttempts >= 2 && lastAttempt.endsWith("|no");
  const unsupported =
    state.diagnosisAttempts.length > 0 && lastAttempt.endsWith("|no");

  if (!evidence) {
    return (
      <StageFrame
        eyebrow={turnEyebrow(state.teamMembers, "test-runner")}
        title="Reader clues"
        instruction="What confused the readers?"
        footer={
          <PrimaryButton disabled>CHECK</PrimaryButton>
        }
      >
        <SwiftyPrompt tone="warn">Reader notes are missing.</SwiftyPrompt>
      </StageFrame>
    );
  }

  if (evidence.primaryProblem === "worked") {
    const keepClear = () => {
      dispatch({
        type: "SET_FIELD",
        field: "selectedDiagnosis",
        value: "words-problem",
      });
      dispatch({ type: "NEXT_STAGE" });
    };
    return (
      <StageFrame
        eyebrow={turnEyebrow(state.teamMembers, "test-runner")}
        title="Readers got it!"
        instruction="Keep one part clear."
        className="diagnosis-screen"
        footer={<PrimaryButton onClick={keepClear}>KEEP IT CLEAR</PrimaryButton>}
      >
        <ReaderEvidenceCards cards={evidence.cards} compact />
        <div className="diagnosis-success">
          <span aria-hidden="true">✓</span>
          <b>The message worked.</b>
        </div>
      </StageFrame>
    );
  }

  const submit = () => {
    if (!state.selectedDiagnosis || state.selectedEvidenceCard === null) return;
    const supported = isDiagnosisSupported(
      evidence,
      state.selectedDiagnosis,
      state.selectedEvidenceCard,
    );
    dispatch({
      type: "ADD_DIAGNOSIS",
      answer: `${state.selectedDiagnosis}|${state.selectedEvidenceCard}|${
        supported ? "yes" : "no"
      }`,
    });
    if (supported) dispatch({ type: "NEXT_STAGE" });
  };

  return (
    <StageFrame
      eyebrow={turnEyebrow(state.teamMembers, "test-runner")}
      title="Reader clues"
      instruction="What confused the readers?"
      className="diagnosis-screen"
      footer={
        <PrimaryButton
          disabled={
            !state.selectedDiagnosis || state.selectedEvidenceCard === null
          }
          onClick={submit}
        >
          CHECK
        </PrimaryButton>
      }
    >
      <div className="evidence-diagnosis">
        <ReaderEvidenceCards
          cards={evidence.cards}
          selectable
          compact
          selectedIndex={state.selectedEvidenceCard}
          strongestIndex={evidence.strongestCardIndex}
          pulseStrongest={hintReady}
          onSelect={(index) =>
            dispatch({
              type: "SET_FIELD",
              field: "selectedEvidenceCard",
              value: index,
            })
          }
        />

        <section className="diagnosis-categories">
          {DIAGNOSES.map((diagnosis) => (
            <button
              key={diagnosis.id}
              className={
                state.selectedDiagnosis === diagnosis.id ? "is-selected" : ""
              }
              onClick={() =>
                dispatch({
                  type: "SET_FIELD",
                  field: "selectedDiagnosis",
                  value: diagnosis.id,
                })
              }
              aria-pressed={state.selectedDiagnosis === diagnosis.id}
              style={{ "--diagnosis-color": diagnosis.color } as React.CSSProperties}
              data-testid={`diagnosis-${diagnosis.id}`}
            >
              <span aria-hidden="true">{diagnosis.icon}</span>
              <div>
                <b>{diagnosis.label}</b>
                <small>{diagnosis.description}</small>
              </div>
              <i aria-hidden="true">✓</i>
            </button>
          ))}
        </section>

        {hintReady ? (
          <SwiftyPrompt pose="thinking">This reader gives the biggest clue.</SwiftyPrompt>
        ) : unsupported ? (
          <SwiftyPrompt tone="warn">
            Look at the reader’s reason again.
          </SwiftyPrompt>
        ) : (
          <div className="diagnosis-prompt">
            <span aria-hidden="true">{danger.icon}</span>
            <b>Pick the best reader clue.</b>
          </div>
        )}
      </div>
    </StageFrame>
  );
}

export function FixScreen() {
  const { state, danger, dispatch } = useMission();
  const revision = getRevisionContent(danger.id);
  const problem =
    state.selectedDiagnosis === "example-problem"
      ? "example"
      : state.selectedDiagnosis === "layout-problem"
        ? "layout"
        : "words";
  const safeBefore =
    danger.safeActions.find((choice) => choice.id === state.safeActionChoice)
      ?.label ?? "";
  const exampleBefore =
    danger.scenarios.find((choice) => choice.id === state.storyChoices[0])
      ?.label ?? "";
  const layoutBefore =
    LAYOUTS.find((layout) => layout.id === state.layout)?.label ??
    "Current layout";
  const authoredBefore =
    problem === "words"
      ? safeBefore
      : problem === "example"
        ? exampleBefore
        : layoutBefore;
  const before =
    state.revisionRound === 2 ? state.afterState : authoredBefore;
  const layoutAfter = [
    LAYOUTS.find((layout) => layout.id === state.revisionTemplate)?.label,
    POSITION_OPTIONS.find(
      (position) => position.id === state.revisionPanelPosition,
    )?.label,
    SIZE_OPTIONS.find((size) => size.id === state.revisionPanelSize)?.label,
  ]
    .filter(Boolean)
    .join(" · ");
  const after = problem === "layout" ? layoutAfter : state.revisionDraft.trim();
  const concreteWords =
    problem !== "words" ||
    /\b(do not|stop|tell|show|change|ask|leave|close|stay)\b/i.test(after);
  const validChoice =
    problem === "layout"
      ? Boolean(
          state.revisionTemplate &&
            state.revisionPanelPosition &&
            state.revisionPanelSize,
        )
      : after.length >= 6 && concreteWords;
  const ready =
    validChoice && (state.revisionRound === 1 || after !== before);

  const confirm = () => {
    if (!ready) return;
    dispatch({
      type: "CONFIRM_REVISION",
      area: problem as Exclude<RevisionArea, "">,
      before,
      after,
    });
  };

  return (
    <StageFrame
      eyebrow={state.revisionRound === 2 ? "One more try" : "Fix time"}
      title={state.revisionRound === 2 ? "Try one more fix." : "Fix one part."}
      instruction={
        state.revisionRound === 2
          ? "Stay in the same area."
          : revisionInstruction(problem)
      }
      className={`targeted-fix-screen fix-${problem}`}
      footer={
        <PrimaryButton disabled={!ready} onClick={confirm}>
          TEST THE FIX
        </PrimaryButton>
      }
    >
      <div className="targeted-fix-layout">
        <section className="revision-controls">
          {problem === "words" ? (
            <WordsEditor
              options={revision.wordFixes}
              value={state.revisionDraft}
              selected={state.revisionOption}
              onPick={(id, label) => {
                dispatch({
                  type: "SET_FIELD",
                  field: "revisionOption",
                  value: id,
                });
                dispatch({
                  type: "SET_FIELD",
                  field: "revisionDraft",
                  value: label,
                });
              }}
              onChange={(value) =>
                dispatch({
                  type: "SET_FIELD",
                  field: "revisionDraft",
                  value,
                })
              }
            />
          ) : problem === "example" ? (
            <ExampleEditor
              options={revision.exampleFixes}
              selected={state.revisionOption}
              onPick={(id, label) => {
                dispatch({
                  type: "SET_FIELD",
                  field: "revisionOption",
                  value: id,
                });
                dispatch({
                  type: "SET_FIELD",
                  field: "revisionDraft",
                  value: label,
                });
              }}
            />
          ) : (
            <LayoutEditor />
          )}
        </section>

        <BeforeAfter before={before} after={after} />
      </div>

      {problem === "words" && state.revisionDraft && !concreteWords ? (
        <SwiftyPrompt tone="warn">
          What should the child do next?
        </SwiftyPrompt>
      ) : null}
    </StageFrame>
  );
}

function WordsEditor({
  options,
  value,
  selected,
  onPick,
  onChange,
}: {
  options: Array<{ id: string; label: string; icon?: string }>;
  value: string;
  selected: string;
  onPick: (id: string, label: string) => void;
  onChange: (value: string) => void;
}) {
  return (
    <>
      <h2>Pick clear words.</h2>
      <div className="revision-option-list">
        {options.map((option) => (
          <button
            key={option.id}
            className={selected === option.id ? "is-selected" : ""}
            onClick={() => onPick(option.id, option.label)}
            aria-pressed={selected === option.id}
          >
            <span aria-hidden="true">{option.icon}</span>
            {option.label}
            <i className="selection-mark" aria-hidden="true">✓</i>
          </button>
        ))}
      </div>
      <label className="small-phrase-editor">
        <span>Edit one phrase</span>
        <input
          value={value}
          maxLength={48}
          onChange={(event) => onChange(event.target.value.slice(0, 48))}
          placeholder="Pick a chip first"
        />
        <small>{value.length}/48</small>
      </label>
    </>
  );
}

function ExampleEditor({
  options,
  selected,
  onPick,
}: {
  options: Array<{ id: string; label: string; icon?: string }>;
  selected: string;
  onPick: (id: string, label: string) => void;
}) {
  return (
    <>
      <h2>Make the story fit.</h2>
      <div className="revision-option-list example-options">
        {options.map((option) => (
          <button
            key={option.id}
            className={selected === option.id ? "is-selected" : ""}
            onClick={() => onPick(option.id, option.label)}
            aria-pressed={selected === option.id}
          >
            <span aria-hidden="true">{option.icon}</span>
            {option.label}
            <i className="selection-mark" aria-hidden="true">✓</i>
          </button>
        ))}
      </div>
    </>
  );
}

function LayoutEditor() {
  const { state, dispatch } = useMission();
  return (
    <>
      <h2>Move the safe step.</h2>
      <RevisionGroup label="Template">
        {LAYOUTS.map((layout) => (
          <button
            key={layout.id}
            className={state.revisionTemplate === layout.id ? "is-selected" : ""}
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "revisionTemplate",
                value: layout.id,
              })
            }
            aria-pressed={state.revisionTemplate === layout.id}
          >
            <span aria-hidden="true">▦</span>
            {layout.label}
            <i className="selection-mark" aria-hidden="true">✓</i>
          </button>
        ))}
      </RevisionGroup>
      <RevisionGroup label="Position">
        {POSITION_OPTIONS.map((position) => (
          <button
            key={position.id}
            className={
              state.revisionPanelPosition === position.id ? "is-selected" : ""
            }
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "revisionPanelPosition",
                value: position.id,
              })
            }
            aria-pressed={state.revisionPanelPosition === position.id}
          >
            <span aria-hidden="true">{position.icon}</span>
            {position.label}
            <i className="selection-mark" aria-hidden="true">✓</i>
          </button>
        ))}
      </RevisionGroup>
      <RevisionGroup label="Size">
        {SIZE_OPTIONS.map((size) => (
          <button
            key={size.id}
            className={
              state.revisionPanelSize === size.id ? "is-selected" : ""
            }
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "revisionPanelSize",
                value: size.id,
              })
            }
            aria-pressed={state.revisionPanelSize === size.id}
          >
            <span aria-hidden="true">{size.icon}</span>
            {size.label}
            <i className="selection-mark" aria-hidden="true">✓</i>
          </button>
        ))}
      </RevisionGroup>
    </>
  );
}

function RevisionGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="revision-group">
      <b>{label}</b>
      <div>{children}</div>
    </div>
  );
}

function BeforeAfter({ before, after }: { before: string; after: string }) {
  return (
    <div className="revision-compare">
      <article>
        <small>Before</small>
        <p>{before}</p>
      </article>
      <span aria-hidden="true">→</span>
      <FadeSwap swapKey={after || "empty"} className="comparison-swap">
        <article className="our-fix-card">
          <small>Our Fix</small>
          <p>{after || "Pick one change."}</p>
        </article>
      </FadeSwap>
    </div>
  );
}

function StageFrame({
  eyebrow,
  title,
  instruction,
  children,
  footer,
  className = "",
}: {
  eyebrow: string;
  title: string;
  instruction: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`game-screen ${className}`}>
      <StageIntro eyebrow={eyebrow} title={title} instruction={instruction} />
      <div className="screen-content">{children}</div>
      <footer className="screen-footer">{footer}</footer>
    </section>
  );
}

function revisionInstruction(problem: "words" | "example" | "layout") {
  if (problem === "words") return "Make the action clear.";
  if (problem === "example") return "Make it fit other stories.";
  return "Make the safe step easy to find.";
}
