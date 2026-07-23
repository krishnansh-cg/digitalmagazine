"use client";

import { useState } from "react";
import { ChoiceCard } from "@/src/components/ChoiceCard";
import { ChromebookPreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import {
  REFLECTIONS,
  ROLES,
  type Choice,
} from "@/src/data/missionData";
import { useMission } from "@/src/hooks/useMission";
import { MemberAvatar } from "@/src/components/CartoonAvatar";
import { DangerScreen, MessageScreen } from "@/src/screens/CreateScreens";
import { LayoutLabScreen } from "@/src/screens/LayoutLabScreen";
import {
  ReaderEvidenceScreen,
  ReaderHandoffScreen,
  ReaderLabScreen,
} from "@/src/screens/ReaderLabScreens";
import {
  DiagnoseScreen,
  FixScreen,
} from "@/src/screens/DiagnosisRevisionScreens";
import { TeamSetupScreen } from "@/src/screens/TeamSetupScreen";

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

export function PublishScreen() {
  const { state, dispatch } = useMission();
  const [published, setPublished] = useState(false);
  return (
    <Screen
      eyebrow="Magazine studio"
      title={published ? "Magazine ready!" : "Ready to publish?"}
      instruction={published ? "Reader Lab is next." : "Find the safe step."}
      className="publish-screen"
      footer={
        published
          ? <PrimaryButton onClick={() => dispatch({ type: "NEXT_STAGE" })}>PASS TO READERS</PrimaryButton>
          : <PrimaryButton onClick={() => setPublished(true)} icon="↗">Publish</PrimaryButton>
      }
    >
      <div className={`publish-stage ${published ? "is-published" : ""}`}>
        <div className="publish-device">
          <ChromebookPreview state={state} />
          {published ? <div className="published-stamp">READY<br /><small>Readers next</small></div> : null}
        </div>
        <div className="reader-lab-target" aria-hidden={!published}>
          <span>👀</span>
          <b>Reader Lab</b>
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
        <ChromebookPreview state={state} compact revised />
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
                <MemberAvatar member={member} size="small" />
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
  identity: LayoutLabScreen,
  publish: PublishScreen,
  handoff: ReaderHandoffScreen,
  reader: ReaderLabScreen,
  evidence: ReaderEvidenceScreen,
  diagnose: DiagnoseScreen,
  fix: FixScreen,
  retest: RetestScreen,
  reflect: ReflectScreen,
  cosign: CoSignScreen,
  complete: CompleteScreen,
};
