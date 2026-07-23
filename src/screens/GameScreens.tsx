"use client";

/* eslint-disable @next/next/no-img-element -- Supporting art is pre-sized local SVG. */
import { useState } from "react";
import { ChromebookPreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import { useMission } from "@/src/hooks/useMission";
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
import {
  CoSignScreen,
  CompleteScreen,
  ReflectScreen,
  RetestScreen,
} from "@/src/screens/LearningLoopScreens";
import { TeamSetupScreen } from "@/src/screens/TeamSetupScreen";
import { SwiftyArt } from "@/src/components/MissionArt";
import { ASSET_PATHS } from "@/src/assets/assetManifest";
import {
  PublishTransition,
  StageIntro,
  SuccessPulse,
} from "@/src/components/Motion";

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
      <StageIntro eyebrow={eyebrow} title={title} instruction={instruction} />
      <div className="screen-content">{children}</div>
      <footer className="screen-footer">{footer}</footer>
    </section>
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
        <SwiftyArt pose="pointing" className="intro-swifty" />
        <img className="intro-pencil-cup" src={ASSET_PATHS.props.pencilCup} alt="" aria-hidden="true" />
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
      <PublishTransition published={published}>
        <div className="publish-device">
          <ChromebookPreview state={state} />
          {published ? (
            <SuccessPulse>
              <div className="published-stamp">
                <img src={ASSET_PATHS.stamps.published} alt="" aria-hidden="true" />
                <span>READY<small>Readers next</small></span>
              </div>
            </SuccessPulse>
          ) : null}
        </div>
        <div className="reader-lab-target" aria-hidden={!published}>
          <span>👀</span>
          <b>Reader Lab</b>
        </div>
      </PublishTransition>
    </Screen>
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
