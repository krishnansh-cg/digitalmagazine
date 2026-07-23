"use client";

import { useState } from "react";
import { ChoiceCard } from "@/src/components/ChoiceCard";
import { MagazinePreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import { SwiftyPrompt } from "@/src/components/SwiftyPrompt";
import {
  AVATARS,
  DANGERS,
  IDENTITIES,
  LAYOUTS,
  MASCOTS,
  PALETTES,
  REFLECTIONS,
  ROLES,
  type Choice,
} from "@/src/data/missionData";
import { useMission } from "@/src/hooks/useMission";

function Screen({
  eyebrow,
  title,
  instruction,
  children,
  footer,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  instruction: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`game-screen ${className}`}>
      <header className="screen-heading">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1>{title}</h1>
        <p>{instruction}</p>
      </header>
      <div className="screen-content">{children}</div>
      <footer className="screen-footer">{footer}</footer>
    </section>
  );
}

function ChoiceGrid({
  choices,
  value,
  onChange,
  compact = false,
}: {
  choices: Choice[];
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

export function IntroScreen() {
  const { dispatch } = useMission();
  return (
    <section className="intro-screen">
      <div className="intro-orbit orbit-one" />
      <div className="intro-orbit orbit-two" />
      <div className="intro-copy">
        <span className="mission-pill">Team mission · Grade 4</span>
        <h1>Make safety<br /><em>easy to see.</em></h1>
        <p>Build it. Test it. Fix it.</p>
        <PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })} icon="✦">Start mission</PrimaryButton>
      </div>
      <div className="intro-art" aria-label="A colorful digital magazine">
        <div className="swift-bubble">Ready?</div>
        <div className="swift-avatar" aria-hidden="true"><span>S</span></div>
        <div className="floating-magazine">
          <div className="fake-kicker">SMART CREW</div>
          <div className="fake-title">STOP.<br />CHECK.<br />ASK.</div>
          <div className="fake-shield">✓</div>
          <div className="fake-lines"><i /><i /><i /></div>
        </div>
        <span className="spark spark-a">✦</span>
        <span className="spark spark-b">●</span>
        <span className="spark spark-c">◆</span>
      </div>
    </section>
  );
}

export function TeamSetupScreen() {
  const { state, dispatch } = useMission();
  const ready = state.teamName.trim().length > 1 && state.teamMembers.every((member) => member.name.trim().length > 0);
  return (
    <Screen
      eyebrow="Step 1"
      title="Build your crew"
      instruction="Add four names."
      className="team-setup-screen"
      footer={<PrimaryButton disabled={!ready} onClick={() => dispatch({ type: "NEXT_STAGE" })}>Meet the dangers</PrimaryButton>}
    >
      <label className="team-name-field">
        <span>Team name</span>
        <input
          value={state.teamName}
          onChange={(event) => dispatch({ type: "SET_FIELD", field: "teamName", value: event.target.value.slice(0, 24) })}
          placeholder="The Bright Sparks"
          data-testid="team-name"
          autoComplete="off"
        />
      </label>
      <div className="player-grid">
        {state.teamMembers.map((member, index) => {
          const role = ROLES[index];
          return (
            <div className="player-card" key={role.id} style={{ "--role-color": role.color } as React.CSSProperties}>
              <div className="avatar-picker">
                <button
                  type="button"
                  className="avatar-button"
                  aria-label={`Change ${role.label} avatar`}
                  onClick={() => {
                    const current = AVATARS.indexOf(member.avatar);
                    dispatch({ type: "SET_TEAM_MEMBER", index, field: "avatar", value: AVATARS[(current + 1) % AVATARS.length] });
                  }}
                >
                  {member.avatar}
                </button>
                <span>{role.icon} {role.label}</span>
              </div>
              <input
                aria-label={`${role.label} name`}
                data-testid={`player-name-${index}`}
                value={member.name}
                onChange={(event) => dispatch({ type: "SET_TEAM_MEMBER", index, field: "name", value: event.target.value.slice(0, 16) })}
                placeholder={`Player ${index + 1}`}
                autoComplete="off"
              />
            </div>
          );
        })}
      </div>
    </Screen>
  );
}

export function DangerScreen() {
  const { state, dispatch } = useMission();
  const selected = DANGERS.find((danger) => danger.id === state.selectedDanger);
  return (
    <Screen
      eyebrow="Choose your story"
      title="Pick a danger"
      instruction="Tap one to explore."
      footer={<PrimaryButton disabled={!selected || !state.selectionReason} onClick={() => dispatch({ type: "NEXT_STAGE" })}>Build the message</PrimaryButton>}
    >
      <div className="danger-grid">
        {DANGERS.map((danger) => (
          <button
            key={danger.id}
            type="button"
            className={`danger-card ${state.selectedDanger === danger.id ? "is-selected" : ""}`}
            style={{ "--danger-color": danger.color } as React.CSSProperties}
            onClick={() => dispatch({ type: "TOGGLE_REVIEWED", dangerId: danger.id })}
            data-testid={`danger-${danger.id}`}
          >
            <span className="danger-icon" aria-hidden="true">{danger.icon}</span>
            <strong>{danger.title}</strong>
            <span>{danger.scene}</span>
            <i>{state.reviewedDangers.includes(danger.id) ? "Seen ✓" : "Look"}</i>
          </button>
        ))}
      </div>
      {selected ? (
        <div className="reason-panel">
          <b>Why this one?</b>
          <ChoiceGrid
            choices={selected.reasons}
            value={state.selectionReason}
            compact
            onChange={(value) => dispatch({ type: "SET_FIELD", field: "selectionReason", value })}
          />
        </div>
      ) : null}
    </Screen>
  );
}

export function MessageScreen() {
  const { state, danger, dispatch } = useMission();
  const complete = state.unsafePartChoice && state.safeActionChoice && state.whyItHelpsChoice;
  const lanes = [
    { number: "1", title: "What is unsafe?", field: "unsafePartChoice" as const, choices: danger.unsafeParts },
    { number: "2", title: "What is safer?", field: "safeActionChoice" as const, choices: danger.safeActions },
    { number: "3", title: "Why does it help?", field: "whyItHelpsChoice" as const, choices: danger.whyChoices },
  ];
  return (
    <Screen
      eyebrow="Your safety message"
      title="Build the message"
      instruction="Choose one in each row."
      footer={<PrimaryButton disabled={!complete} onClick={() => dispatch({ type: "NEXT_STAGE" })}>Style the magazine</PrimaryButton>}
    >
      <div className="message-builder">
        {lanes.map((lane) => (
          <div className="message-lane" key={lane.field}>
            <div className="lane-title"><span>{lane.number}</span><b>{lane.title}</b></div>
            <ChoiceGrid
              choices={lane.choices}
              value={state[lane.field]}
              compact
              onChange={(value) => dispatch({ type: "SET_FIELD", field: lane.field, value })}
            />
          </div>
        ))}
      </div>
    </Screen>
  );
}

export function IdentityScreen() {
  const { state, dispatch } = useMission();
  const complete = state.magazineIdentity && state.palette && state.mascotOrIcon && state.layout;
  return (
    <Screen
      eyebrow="Make it yours"
      title="Choose a look"
      instruction="Pick one from each row."
      className="identity-screen"
      footer={<PrimaryButton disabled={!complete} onClick={() => dispatch({ type: "NEXT_STAGE" })}>Preview magazine</PrimaryButton>}
    >
      <div className="identity-layout">
        <div className="style-controls">
          <StyleRow label="Name">
            {IDENTITIES.map((item) => (
              <button key={item.id} className={state.magazineIdentity === item.id ? "active" : ""} onClick={() => dispatch({ type: "SET_FIELD", field: "magazineIdentity", value: item.id })} data-testid={`identity-${item.id}`}>
                <span>{item.mark}</span>{item.label}
              </button>
            ))}
          </StyleRow>
          <StyleRow label="Colors">
            {PALETTES.map((item) => (
              <button key={item.id} className={state.palette === item.id ? "active" : ""} onClick={() => dispatch({ type: "SET_FIELD", field: "palette", value: item.id })} data-testid={`palette-${item.id}`}>
                <span className="palette-dots">{item.colors.map((color) => <i key={color} style={{ background: color }} />)}</span>{item.label}
              </button>
            ))}
          </StyleRow>
          <StyleRow label="Buddy">
            {MASCOTS.map((item) => (
              <button key={item.id} className={state.mascotOrIcon === item.id ? "active" : ""} onClick={() => dispatch({ type: "SET_FIELD", field: "mascotOrIcon", value: item.id })} data-testid={`mascot-${item.id}`}>
                <span>{item.icon}</span>{item.label}
              </button>
            ))}
          </StyleRow>
          <StyleRow label="Layout">
            {LAYOUTS.map((item) => (
              <button key={item.id} className={state.layout === item.id ? "active" : ""} onClick={() => dispatch({ type: "SET_FIELD", field: "layout", value: item.id })} data-testid={`layout-${item.id}`}>
                <span className={`layout-mark mark-${item.id}`}><i /><i /></span>{item.label}
              </button>
            ))}
          </StyleRow>
        </div>
        <MagazinePreview state={state} mini />
      </div>
    </Screen>
  );
}

function StyleRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="style-row">
      <b>{label}</b>
      <div>{children}</div>
    </div>
  );
}

export function PublishScreen() {
  const { state, dispatch } = useMission();
  const [published, setPublished] = useState(false);
  return (
    <Screen
      eyebrow="Your first edition"
      title={published ? "Magazine ready!" : "Ready to publish?"}
      instruction={published ? "Pass the device to another team." : "Check your safety steps."}
      className="publish-screen"
      footer={
        published
          ? <PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })}>Partner handoff</PrimaryButton>
          : <PrimaryButton onClick={() => setPublished(true)} icon="↗">Publish</PrimaryButton>
      }
    >
      <div className={`publish-stage ${published ? "is-published" : ""}`}>
        <MagazinePreview state={state} />
        {published ? <div className="published-stamp">PUBLISHED<br /><small>Nice work!</small></div> : null}
      </div>
    </Screen>
  );
}

export function HandoffScreen() {
  const { state, dispatch } = useMission();
  return (
    <Screen
      eyebrow="Reader test"
      title="Pass the device"
      instruction="A partner team reads next."
      className="handoff-screen"
      footer={<PrimaryButton onClick={() => dispatch({ type: "START_READER" })} icon="👋">I’m the reader</PrimaryButton>}
    >
      <div className="handoff-visual">
        <div className="device-card">
          <MagazinePreview state={state} mini />
        </div>
        <div className="handoff-arrow"><span>→</span></div>
        <div className="reader-team">
          <div>👀</div>
          <strong>Reader team</strong>
          <span>No hints yet!</span>
        </div>
      </div>
      <SwiftyPrompt>Readers only: look for the safest step.</SwiftyPrompt>
    </Screen>
  );
}

export function ReaderScreen() {
  const { state, danger, dispatch } = useMission();
  const choice = danger.readerChoices.find((item) => item.id === state.readerResponse);
  return (
    <Screen
      eyebrow="Reader challenge"
      title={danger.readerQuestion}
      instruction="Use the magazine clue."
      className="reader-screen"
      footer={
        <PrimaryButton
          disabled={!choice}
          onClick={() => choice && dispatch({ type: "RECORD_READER", response: choice.id, choiceLabel: choice.label, wasCorrect: Boolean(choice.correct) })}
          icon="✓"
        >
          Lock answer
        </PrimaryButton>
      }
    >
      <div className="reader-layout">
        <MagazinePreview state={state} mini />
        <ChoiceGrid choices={danger.readerChoices} value={state.readerResponse} onChange={(value) => dispatch({ type: "SET_FIELD", field: "readerResponse", value })} />
      </div>
    </Screen>
  );
}

export function EvidenceScreen() {
  const { state, dispatch } = useMission();
  const evidence = state.readerEvidence;
  return (
    <Screen
      eyebrow="Reader evidence"
      title="What happened?"
      instruction="Look at the clues."
      footer={<PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })}>Find the problem</PrimaryButton>}
    >
      <div className="evidence-board">
        <EvidenceCard icon={evidence?.wasCorrect ? "✓" : "?"} label="Reader chose" value={evidence?.choiceLabel ?? "No answer"} tone={evidence?.wasCorrect ? "good" : "warn"} />
        <EvidenceCard icon="◷" label="Time" value={`${evidence?.seconds ?? 1} seconds`} />
        <EvidenceCard icon="◎" label="Missed area" value={evidence?.missedArea ?? "Safe step"} tone={evidence?.wasCorrect ? "good" : "warn"} />
      </div>
      <SwiftyPrompt tone={evidence?.wasCorrect ? "good" : "warn"}>
        {evidence?.wasCorrect ? "The safe step worked." : "The safe step was hard to spot."}
      </SwiftyPrompt>
    </Screen>
  );
}

function EvidenceCard({ icon, label, value, tone = "plain" }: { icon: string; label: string; value: string; tone?: "plain" | "good" | "warn" }) {
  return (
    <div className={`evidence-card evidence-${tone}`}>
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

export function DiagnoseScreen() {
  const { state, dispatch } = useMission();
  const evidenceCorrect = Boolean(state.readerEvidence?.wasCorrect);
  const correct = evidenceCorrect ? "worked" : "safe-step";
  const options: Choice[] = evidenceCorrect
    ? [
        { id: "worked", label: "The message worked.", icon: "✓" },
        { id: "colors", label: "The colors were wrong.", icon: "🎨" },
        { id: "story", label: "The story was missing.", icon: "📖" },
      ]
    : [
        { id: "safe-step", label: "Safe step was hidden.", icon: "🛑" },
        { id: "mascot", label: "Mascot was too small.", icon: "⭐" },
        { id: "team-name", label: "Team name was short.", icon: "✏️" },
      ];
  const lastWrong = state.diagnosisAttempts.length > 0 && state.diagnosisAttempts[state.diagnosisAttempts.length - 1] !== correct;
  const submit = () => {
    if (!state.selectedDiagnosis) return;
    dispatch({ type: "ADD_DIAGNOSIS", answer: state.selectedDiagnosis });
    if (state.selectedDiagnosis === correct) dispatch({ type: "NEXT_STAGE" });
  };
  return (
    <Screen
      eyebrow="Editor check"
      title="Find the problem"
      instruction="What confused the readers?"
      footer={<PrimaryButton disabled={!state.selectedDiagnosis} onClick={submit}>Check answer</PrimaryButton>}
    >
      <div className="diagnosis-wrap">
        <ChoiceGrid choices={options} value={state.selectedDiagnosis} onChange={(value) => dispatch({ type: "SET_FIELD", field: "selectedDiagnosis", value })} />
        <button className="hint-button" onClick={() => dispatch({ type: "USE_HINT" })} data-testid="hint-button">? Show a hint</button>
        {state.hintUse > 0 ? <SwiftyPrompt>Match your answer to the reader clues.</SwiftyPrompt> : null}
        {lastWrong ? <SwiftyPrompt tone="warn">Try what the reader missed.</SwiftyPrompt> : null}
      </div>
    </Screen>
  );
}

export function FixScreen() {
  const { state, danger, dispatch } = useMission();
  const safe = danger.safeActions.find((item) => item.id === state.safeActionChoice)?.label ?? "";
  const why = danger.whyChoices.find((item) => item.id === state.whyItHelpsChoice)?.label ?? "";
  const fixes = [
    { id: "safe-step", label: "Safe step", before: safe, after: `🛑 ${safe}` },
    { id: "headline", label: "Headline", before: danger.title, after: `STOP: ${danger.title}` },
    { id: "why", label: "Why it helps", before: why, after: `💡 ${why}` },
  ];
  const selectedFix = fixes.find((item) => item.id === state.revisedArea);
  return (
    <Screen
      eyebrow="Revision round"
      title="Fix one part"
      instruction="Make the safe step easy to find."
      className="fix-screen"
      footer={<PrimaryButton disabled={!selectedFix} onClick={() => dispatch({ type: "NEXT_STAGE" })}>Test it again</PrimaryButton>}
    >
      <div className="fix-layout">
        <div className="fix-options">
          {fixes.map((fix) => (
            <button
              key={fix.id}
              className={state.revisedArea === fix.id ? "is-selected" : ""}
              onClick={() => dispatch({ type: "SET_REVISION", area: fix.id, before: fix.before, after: fix.after })}
              data-testid={`fix-${fix.id}`}
            >
              <span>{fix.id === "safe-step" ? "🛑" : fix.id === "headline" ? "📰" : "💡"}</span>
              <b>{fix.label}</b>
              <small>{state.revisedArea === fix.id ? "Fixed ✓" : "Choose"}</small>
            </button>
          ))}
        </div>
        <div className="before-after">
          <div><small>Before</small><p>{selectedFix?.before ?? "Pick one part."}</p></div>
          <span>→</span>
          <div className="after-card"><small>After</small><p>{selectedFix?.after ?? "Your fix appears here."}</p></div>
        </div>
      </div>
    </Screen>
  );
}

export function RetestScreen() {
  const { state, danger, dispatch } = useMission();
  const [answer, setAnswer] = useState("");
  const choice = danger.readerChoices.find((item) => item.id === answer);
  return (
    <Screen
      eyebrow="New reader"
      title="Test it again"
      instruction="Pick the safest step."
      className="reader-screen"
      footer={<PrimaryButton disabled={!choice} onClick={() => choice && dispatch({ type: "RECORD_RETEST", response: choice.id, wasCorrect: Boolean(choice.correct) })}>See the result</PrimaryButton>}
    >
      <div className="reader-layout">
        <MagazinePreview state={state} mini revised />
        <ChoiceGrid choices={danger.readerChoices} value={answer} onChange={setAnswer} />
      </div>
    </Screen>
  );
}

export function ReflectScreen() {
  const { state, dispatch } = useMission();
  return (
    <Screen
      eyebrow="Team reflection"
      title={state.retestResult?.wasCorrect ? "Your fix worked!" : "Good testing!"}
      instruction="What did your team learn?"
      footer={<PrimaryButton disabled={!state.reflection} onClick={() => dispatch({ type: "NEXT_STAGE" })}>Team co-sign</PrimaryButton>}
    >
      <div className={`result-burst ${state.retestResult?.wasCorrect ? "success" : "keep-going"}`}>
        <span>{state.retestResult?.wasCorrect ? "✓" : "↻"}</span>
        <div><b>{state.retestResult?.wasCorrect ? "Clear choice" : "Keep improving"}</b><small>{state.retestResult?.wasCorrect ? "The safe step stood out." : "Testing still gave a useful clue."}</small></div>
      </div>
      <ChoiceGrid choices={REFLECTIONS} value={state.reflection} onChange={(value) => dispatch({ type: "SET_FIELD", field: "reflection", value })} />
    </Screen>
  );
}

export function CoSignScreen() {
  const { state, dispatch } = useMission();
  const allSigned = state.coSignState.every(Boolean);
  return (
    <Screen
      eyebrow="Final team check"
      title="Co-sign your work"
      instruction="Each teammate taps once."
      footer={<PrimaryButton disabled={!allSigned} onClick={() => dispatch({ type: "FINALIZE" })} icon="★">Finish mission</PrimaryButton>}
    >
      <div className="cosign-card">
        <div className="cosign-promise">“We tested it. We made it clearer.”</div>
        <div className="signature-grid">
          {state.teamMembers.map((member, index) => {
            const role = ROLES.find((item) => item.id === member.role);
            return (
              <button
                key={member.role}
                className={state.coSignState[index] ? "signed" : ""}
                onClick={() => dispatch({ type: "TOGGLE_COSIGN", index })}
                data-testid={`cosign-${index}`}
              >
                <span>{member.avatar}</span>
                <div><b>{member.name}</b><small>{role?.label}</small></div>
                <i>{state.coSignState[index] ? "✓" : "Tap"}</i>
              </button>
            );
          })}
        </div>
      </div>
    </Screen>
  );
}

export function CompleteScreen() {
  const { state, danger, dispatch } = useMission();
  const reflection = REFLECTIONS.find((item) => item.id === state.reflection)?.label;
  const stars = state.finalTier === "Clarity Champions" ? 3 : state.finalTier === "Safety Editors" ? 2 : 1;
  return (
    <section className="complete-screen">
      <div className="confetti-field" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      <div className="completion-badge"><span>✓</span></div>
      <span className="eyebrow">Mission complete</span>
      <h1>{state.finalTier}</h1>
      <p>{state.teamName} made safety clearer.</p>
      <div className="tier-stars" aria-label={`${stars} stars`}>{[0, 1, 2].map((star) => <span className={star < stars ? "earned" : ""} key={star}>★</span>)}</div>
      <div className="summary-card">
        <div><span>{danger.icon}</span><small>Danger</small><b>{danger.title}</b></div>
        <div><span>🛠️</span><small>Fixed</small><b>{state.revisedArea.replace("-", " ") || "One part"}</b></div>
        <div><span>💭</span><small>Learned</small><b>{reflection ?? "Testing helps."}</b></div>
      </div>
      <button className="secondary-button play-again" onClick={() => dispatch({ type: "RESET" })}>Play again</button>
    </section>
  );
}

export const SCREEN_MAP = {
  intro: IntroScreen,
  team: TeamSetupScreen,
  danger: DangerScreen,
  message: MessageScreen,
  identity: IdentityScreen,
  publish: PublishScreen,
  handoff: HandoffScreen,
  reader: ReaderScreen,
  evidence: EvidenceScreen,
  diagnose: DiagnoseScreen,
  fix: FixScreen,
  retest: RetestScreen,
  reflect: ReflectScreen,
  cosign: CoSignScreen,
  complete: CompleteScreen,
};
