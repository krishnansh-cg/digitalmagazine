"use client";

/* eslint-disable @next/next/no-img-element -- Signature art is a tiny local SVG. */
import { useState } from "react";
import { ChoiceCard } from "@/src/components/ChoiceCard";
import { MemberAvatar } from "@/src/components/CartoonAvatar";
import { ChromebookPreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import {
  BIGGER_SKILLS,
  REFLECTION_PARTS,
  RETEST_CONFIDENCE,
  RETEST_REASONS,
  getRetestContent,
} from "@/src/data/retestData";
import {
  buildReflectionSentence,
  getComparisonCopy,
  getProblemLabel,
} from "@/src/game/completion";
import type {
  ReflectionPhase,
  RevisionArea,
} from "@/src/game/types";
import { useMission } from "@/src/hooks/useMission";
import { ASSET_PATHS } from "@/src/assets/assetManifest";
import { SwiftyArt } from "@/src/components/MissionArt";
import { FadeSwap, SignOffStamp, StageIntro } from "@/src/components/Motion";

export function RetestScreen() {
  const { state, danger, dispatch } = useMission();
  const content = getRetestContent(danger.id);
  const scenario =
    content.scenarios[Math.min(state.retestAttempts.length, 1)];
  const answer = danger.readerChoices.find(
    (choice) => choice.id === state.retestResponse,
  );
  const area = (state.revisedArea || "words") as Exclude<RevisionArea, "">;
  const reasons = RETEST_REASONS[area];
  const result = state.retestResult;
  const canRetry = !result?.improved && state.retestAttempts.length === 1;
  const currentReader = state.readerTeamMembers[state.retestCheckIndex];

  if (state.retestPhase === "handoff") {
    return (
      <LoopScreen
        eyebrow="Reader Mode"
        title="Pass to readers"
        instruction="A reader will test the fix."
        footer={
          <PrimaryButton
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "retestPhase",
                value: "magazine",
              })
            }
          >
            WE ARE READY
          </PrimaryButton>
        }
      >
        <div className="retest-handoff">
          <span aria-hidden="true">💻</span>
          <i aria-hidden="true">→</i>
          <div aria-label="Reader">
            <span className="handoff-reader-avatar" aria-hidden="true">
              {currentReader ? (
                <MemberAvatar member={currentReader} size="small" />
              ) : (
                "🧒🏽"
              )}
            </span>
            <b>{currentReader?.name || "Reader Team"}</b>
            <small>
              Reader {state.retestCheckIndex + 1} of {state.readerTeamSize}
            </small>
          </div>
        </div>
      </LoopScreen>
    );
  }

  if (state.retestPhase === "magazine") {
    return (
      <LoopScreen
        eyebrow="Reader Mode"
        title="Read the fixed page."
        instruction="Find the safe step."
        footer={
          <PrimaryButton
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "retestPhase",
                value: "challenge",
              })
            }
          >
            NEW STORY
          </PrimaryButton>
        }
      >
        <div className="retest-magazine">
          <ChromebookPreview state={state} revised lab />
        </div>
      </LoopScreen>
    );
  }

  if (state.retestPhase === "challenge") {
    return (
      <LoopScreen
        eyebrow="New situation"
        title="What should the child do?"
        instruction="Pick one action."
        footer={
          <PrimaryButton
            disabled={!answer}
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "retestPhase",
                value: "feedback",
              })
            }
          >
            NEXT
          </PrimaryButton>
        }
      >
        <div className="retest-challenge">
          <article className="retest-scenario">
            <span aria-hidden="true">{danger.icon}</span>
            <p>{scenario.prompt}</p>
          </article>
          <LoopChoiceGrid
            choices={danger.readerChoices}
            value={state.retestResponse}
            onChange={(value) =>
              dispatch({
                type: "SET_FIELD",
                field: "retestResponse",
                value,
              })
            }
          />
        </div>
      </LoopScreen>
    );
  }

  if (state.retestPhase === "feedback") {
    return (
      <LoopScreen
        eyebrow="Reader check"
        title="How sure are you?"
        instruction="Pick one."
        footer={
          <PrimaryButton
            disabled={
              !answer || !state.retestConfidence || !state.retestReason
            }
            onClick={() =>
              answer &&
              dispatch({
                type: "RECORD_RETEST_MEMBER",
                response: answer.id,
                wasCorrect: Boolean(answer.correct),
                confidence: state.retestConfidence,
                reason: state.retestReason,
              })
            }
          >
            TEST AGAIN
          </PrimaryButton>
        }
      >
        <div className="retest-feedback">
          <LoopChoiceGrid
            choices={RETEST_CONFIDENCE}
            value={state.retestConfidence}
            onChange={(value) =>
              dispatch({
                type: "SET_FIELD",
                field: "retestConfidence",
                value,
              })
            }
            compact
          />
          {state.retestConfidence ? (
            <section className="retest-reasons">
              <h2>Why?</h2>
              <LoopChoiceGrid
                choices={reasons}
                value={state.retestReason}
                onChange={(value) =>
                  dispatch({
                    type: "SET_FIELD",
                    field: "retestReason",
                    value,
                  })
                }
                compact
              />
            </section>
          ) : null}
        </div>
      </LoopScreen>
    );
  }

  return (
    <LoopScreen
      eyebrow={`Reader test ${state.retestAttempts.length}`}
      title={result?.improved ? "The fix helped!" : "Check the result."}
      instruction="Compare before and after."
      className="retest-result-screen"
      footer={
        canRetry ? (
          <PrimaryButton
            onClick={() => dispatch({ type: "START_SECOND_REVISION" })}
          >
            TRY ONE MORE
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })}>
            REFLECT
          </PrimaryButton>
        )
      }
    >
      <div className="reader-comparison">
        <ComparisonCard
          label="Before"
          icon="◌"
          text={beforeReaderCopy(state.revisedArea)}
        />
        <span aria-hidden="true">→</span>
        <ComparisonCard
          label="After"
          icon={result?.improved ? "✓" : "↻"}
          text={getComparisonCopy(state.revisedArea, result)}
          positive={Boolean(result?.improved)}
        />
      </div>
    </LoopScreen>
  );
}

export function ReflectScreen() {
  const { state, dispatch } = useMission();
  const [editingSentence, setEditingSentence] = useState(false);
  const generated = buildReflectionSentence(
    state.reflectionChanged,
    state.reflectionBecause,
    state.reflectionAfter,
  );
  const partsMatch =
    Boolean(state.reflectionChanged) &&
    state.reflectionChanged === state.reflectionBecause &&
    state.reflectionChanged === state.reflectionAfter;
  const sentence = state.reflectionSentence || generated;

  if (state.reflectionPhase === "skill") {
    const skillReady =
      Boolean(state.reflection) &&
      (state.reflection !== "own" ||
        state.reflectionCustom.trim().length >= 3);
    return (
      <LoopScreen
        eyebrow="Team reflection"
        title="What did your team learn?"
        instruction="Pick one big idea."
        footer={
          <PrimaryButton
            disabled={!skillReady}
            onClick={() => dispatch({ type: "NEXT_STAGE" })}
          >
            TEAM SIGN
          </PrimaryButton>
        }
      >
        <div className="bigger-skill">
          <LoopChoiceGrid
            choices={BIGGER_SKILLS}
            value={state.reflection}
            onChange={(value) =>
              dispatch({
                type: "SET_FIELD",
                field: "reflection",
                value,
              })
            }
          />
          {state.reflection === "own" ? (
            <label className="reflection-edit">
              <span>Our idea</span>
              <input
                value={state.reflectionCustom}
                maxLength={60}
                onChange={(event) =>
                  dispatch({
                    type: "SET_FIELD",
                    field: "reflectionCustom",
                    value: event.target.value.slice(0, 60),
                  })
                }
                placeholder="Type a short idea"
              />
            </label>
          ) : null}
        </div>
      </LoopScreen>
    );
  }

  return (
    <LoopScreen
      eyebrow="Team reflection"
      title="Build your sentence"
      instruction="Pick three matching parts."
      footer={
        <PrimaryButton
          disabled={!partsMatch}
          onClick={() => {
            dispatch({
              type: "SET_FIELD",
              field: "reflectionSentence",
              value: sentence,
            });
            dispatch({
              type: "SET_FIELD",
              field: "reflectionPhase",
              value: "skill" as ReflectionPhase,
            });
          }}
        >
          BIG IDEA
        </PrimaryButton>
      }
    >
      <div className="reflection-builder">
        <ReflectionRow
          label="We changed:"
          choices={REFLECTION_PARTS.changed}
          value={state.reflectionChanged}
          onChange={(value) =>
            setReflectionPart(dispatch, "reflectionChanged", value)
          }
        />
        <ReflectionRow
          label="because readers:"
          choices={REFLECTION_PARTS.because}
          value={state.reflectionBecause}
          onChange={(value) =>
            setReflectionPart(dispatch, "reflectionBecause", value)
          }
        />
        <ReflectionRow
          label="after our change:"
          choices={REFLECTION_PARTS.after}
          value={state.reflectionAfter}
          onChange={(value) =>
            setReflectionPart(dispatch, "reflectionAfter", value)
          }
        />
        <div className="reflection-sentence-card">
          <span>Our sentence</span>
          {editingSentence ? (
            <input
              aria-label="Edit our sentence"
              value={sentence}
              maxLength={120}
              onChange={(event) =>
                dispatch({
                  type: "SET_FIELD",
                  field: "reflectionSentence",
                  value: event.target.value.slice(0, 120),
                })
              }
              autoFocus
            />
          ) : (
            <p aria-live="polite">{sentence || "Pick three parts."}</p>
          )}
          {partsMatch ? (
            <button
              type="button"
              className="sentence-edit-button"
              onClick={() => setEditingSentence((editing) => !editing)}
              aria-expanded={editingSentence}
            >
              {editingSentence ? "Done" : "Edit"}
            </button>
          ) : null}
        </div>
        {!partsMatch &&
        state.reflectionChanged &&
        state.reflectionBecause &&
        state.reflectionAfter ? (
          <div className="reflection-nudge">Keep the three parts together.</div>
        ) : null}
      </div>
    </LoopScreen>
  );
}

export function CoSignScreen() {
  const { state, dispatch } = useMission();
  const allSigned = state.coSignState.every(Boolean);
  const credits = [
    "Researched by",
    "Written by",
    "Designed by",
    "Tested by",
  ];
  return (
    <LoopScreen
      eyebrow="Final team check"
      title="Team check"
      instruction="Each teammate taps their picture."
      footer={
        <PrimaryButton
          disabled={!allSigned}
          onClick={() => dispatch({ type: "FINALIZE" })}
          icon="★"
        >
          FINISH MISSION
        </PrimaryButton>
      }
    >
      <div className="cosign-card">
        <div className="cosign-promise">“We tested it. We made it clearer.”</div>
        <div className="signature-grid">
          {state.teamMembers.map((member, index) => (
            <button
              type="button"
              key={member.role}
              className={state.coSignState[index] ? "signed" : ""}
              onClick={() => dispatch({ type: "TOGGLE_COSIGN", index })}
              aria-pressed={state.coSignState[index]}
              data-testid={`cosign-${index}`}
            >
              <MemberAvatar member={member} size="small" />
              <div>
                <small>{credits[index]}</small>
                <b>{member.name || `Player ${index + 1}`}</b>
              </div>
              <i>{state.coSignState[index] ? "✓" : "Tap"}</i>
              {state.coSignState[index] ? (
                <SignOffStamp>
                  <img src={ASSET_PATHS.stamps.signed} alt="" aria-hidden="true" />
                  <span>SIGNED</span>
                </SignOffStamp>
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </LoopScreen>
  );
}

export function CompleteScreen() {
  const { state, danger, dispatch } = useMission();
  const [view, setView] = useState<"summary" | "magazine" | "compare">(
    "summary",
  );
  const firstResult = state.readerEvidence?.wasCorrect
    ? "Safe action picked"
    : "Safe action missed";
  const reflection =
    state.reflectionSentence ||
    buildReflectionSentence(
      state.reflectionChanged,
      state.reflectionBecause,
      state.reflectionAfter,
    ) ||
    "Testing helped our team improve.";

  if (view === "magazine") {
    return (
      <section className="complete-screen completion-detail">
        <span className="eyebrow">Our final magazine</span>
        <h1>Ready for readers.</h1>
        <div className="completion-magazine">
          <ChromebookPreview state={state} revised />
        </div>
        <button
          className="secondary-button"
          type="button"
          onClick={() => setView("summary")}
        >
          BACK
        </button>
      </section>
    );
  }

  if (view === "compare") {
    return (
      <section className="complete-screen completion-detail">
        <span className="eyebrow">Before and after</span>
        <h1>One focused fix.</h1>
        <div className="completion-before-after">
          <ComparisonCard
            label="Before"
            icon="◌"
            text={state.beforeState || beforeReaderCopy(state.revisedArea)}
          />
          <span aria-hidden="true">→</span>
          <ComparisonCard
            label="Our Fix"
            icon="✓"
            text={state.afterState || "One clear change"}
            positive
          />
        </div>
        <p className="completion-result-copy">
          {getComparisonCopy(state.revisedArea, state.retestResult)}
        </p>
        <button
          className="secondary-button"
          type="button"
          onClick={() => setView("summary")}
        >
          BACK
        </button>
      </section>
    );
  }

  return (
    <section className="complete-screen phase-seven-complete">
      <div className="confetti-field" aria-hidden="true">
        <i /><i /><i /><i /><i /><i />
      </div>
      <SwiftyArt pose="celebrating" className="completion-swifty" decorative />
      <div className="completion-badge"><span>✓</span></div>
      <span className="eyebrow">Mission complete</span>
      <h1>{state.finalTier || "Cub Reporters"}</h1>
      <p>{state.teamName || "Your team"} made safety clearer.</p>

      <div className="completion-main">
        <ChromebookPreview state={state} compact revised />
        <div className="completion-facts">
          <CompletionFact label="Danger" text={danger.title} icon={danger.icon} />
          <CompletionFact label="First reader" text={firstResult} icon="👀" />
          <CompletionFact
            label="Problem found"
            text={getProblemLabel(state.revisedArea)}
            icon="🔎"
          />
          <CompletionFact
            label="Our fix"
            text={state.afterState || "One clear change"}
            icon="🛠️"
          />
          <CompletionFact
            label="Retest"
            text={getComparisonCopy(state.revisedArea, state.retestResult)}
            icon="✓"
          />
        </div>
      </div>

      <div className="completion-reflection">
        <span aria-hidden="true">💭</span>
        <p>{reflection}</p>
      </div>

      <div className="completion-credits">
        {state.teamMembers.map((member, index) => (
          <div key={member.role}>
            <MemberAvatar member={member} size="small" />
            <small>
              {["Researched", "Written", "Designed", "Tested"][index]} by
            </small>
            <b>{member.name || `Player ${index + 1}`}</b>
          </div>
        ))}
      </div>

      <div className="completion-actions">
        <button
          className="secondary-button"
          type="button"
          onClick={() => setView("magazine")}
        >
          VIEW MAGAZINE
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => setView("compare")}
        >
          COMPARE CHANGES
        </button>
        <PrimaryButton onClick={() => dispatch({ type: "RESET" })}>
          NEW TEAM
        </PrimaryButton>
      </div>
    </section>
  );
}

function LoopScreen({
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
    <FadeSwap swapKey={`${className}-${title}`} className="screen-swap">
      <section className={`game-screen ${className}`}>
        <StageIntro eyebrow={eyebrow} title={title} instruction={instruction} />
        <div className="screen-content">{children}</div>
        <footer className="screen-footer">{footer}</footer>
      </section>
    </FadeSwap>
  );
}

function LoopChoiceGrid({
  choices,
  value,
  onChange,
  compact = false,
}: {
  choices: Array<{ id: string; label: string; icon?: string }>;
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  return (
    <div className={`choice-grid ${compact ? "compact-grid" : ""}`}>
      {choices.map((choice) => (
        <ChoiceCard
          key={choice.id}
          id={choice.id}
          label={choice.label}
          icon={choice.icon}
          selected={choice.id === value}
          onClick={() => onChange(choice.id)}
          compact={compact}
        />
      ))}
    </div>
  );
}

function ComparisonCard({
  label,
  icon,
  text,
  positive = false,
}: {
  label: string;
  icon: string;
  text: string;
  positive?: boolean;
}) {
  return (
    <article className={`comparison-card ${positive ? "is-positive" : ""}`}>
      <small>{label}</small>
      <span aria-hidden="true">{icon}</span>
      <p>{text}</p>
    </article>
  );
}

function ReflectionRow({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: ReadonlyArray<{ id: string; label: string; icon?: string }>;
  value: string;
  onChange: (value: RevisionArea) => void;
}) {
  return (
    <section className="reflection-row">
      <h2>{label}</h2>
      <div>
        {choices.map((choice) => (
          <button
            type="button"
            key={choice.id}
            className={value === choice.id ? "is-selected" : ""}
            onClick={() => onChange(choice.id as RevisionArea)}
            aria-pressed={value === choice.id}
          >
            <span aria-hidden="true">{choice.icon}</span>
            {choice.label}
          </button>
        ))}
      </div>
    </section>
  );
}

function CompletionFact({
  label,
  text,
  icon,
}: {
  label: string;
  text: string;
  icon: string;
}) {
  return (
    <div>
      <span aria-hidden="true">{icon}</span>
      <small>{label}</small>
      <b>{text}</b>
    </div>
  );
}

function beforeReaderCopy(area: RevisionArea) {
  if (area === "words") return "Readers had no clear step.";
  if (area === "example") return "The story felt different.";
  if (area === "layout") return "The safe step was hidden.";
  return "Readers left a clue.";
}

function setReflectionPart(
  dispatch: ReturnType<typeof useMission>["dispatch"],
  field: "reflectionChanged" | "reflectionBecause" | "reflectionAfter",
  value: RevisionArea,
) {
  dispatch({ type: "SET_FIELD", field, value });
  dispatch({
    type: "SET_FIELD",
    field: "reflectionSentence",
    value: "",
  });
}
