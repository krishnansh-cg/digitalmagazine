/* eslint-disable @next/next/no-img-element -- Tiny local art assets avoid runtime image transforms. */
import {
  DANGERS,
  MASCOTS,
  PALETTES,
  getMagazineMark,
  getMagazineTitle,
} from "@/src/data/missionData";
import type { GameState } from "@/src/game/types";
import { ASSET_PATHS } from "@/src/assets/assetManifest";

export function MagazinePreview({
  state,
  mini = false,
  revised = false,
  lab = false,
}: {
  state: GameState;
  mini?: boolean;
  revised?: boolean;
  lab?: boolean;
}) {
  const danger = DANGERS.find((item) => item.id === state.selectedDanger) ?? DANGERS[0];
  const palette = PALETTES.find((item) => item.id === state.palette) ?? PALETTES[0];
  const mascot = MASCOTS.find((item) => item.id === state.mascotOrIcon) ?? MASCOTS[0];
  const title = getMagazineTitle(danger.id, state.magazineIdentity);
  const mark = getMagazineMark(danger.id, state.magazineIdentity);
  const safe =
    danger.safeActions.find((item) => item.id === state.safeActionChoice)?.label ??
    "Pick a safe step.";
  const why =
    danger.whyChoices.find((item) => item.id === state.whyItHelpsChoice)?.label ??
    "Show why it helps.";
  const unsafe =
    danger.unsafeParts.find((item) => item.id === state.unsafePartChoice)?.label ??
    danger.scene;
  const happened =
    danger.scenarios.find((item) => item.id === state.storyChoices[0])?.label ??
    danger.scene;
  const happenedText =
    revised && state.revisedArea === "example" ? state.afterState : happened;
  const safeText =
    revised && state.revisedArea === "words" ? state.afterState : safe;
  const layout =
    revised && state.revisedArea === "layout"
      ? state.revisionTemplate || state.layout || "split-spotlight"
      : state.layout || "split-spotlight";
  const revisionClasses =
    revised && state.revisedArea === "layout"
      ? `revision-position-${state.revisionPanelPosition} revision-size-${state.revisionPanelSize}`
      : "";

  return (
    <article
      className={`magazine-preview layout-${layout} ${mini ? "is-mini" : ""} ${lab ? "is-lab-preview" : ""} ${revised ? "is-revised" : ""} ${revisionClasses}`}
      style={
        {
          "--mag-main": palette.colors[0],
          "--mag-pop": palette.colors[1],
          "--mag-paper": palette.colors[2],
        } as React.CSSProperties
      }
      aria-label={`${title} magazine preview`}
    >
      <img className="magazine-paper-motif" src={ASSET_PATHS.motifs.paper} alt="" aria-hidden="true" />
      <header className="magazine-topline">
        <div className="magazine-kicker">{mark} {title}</div>
        <span className="magazine-mascot" aria-hidden="true">{mascot.icon}</span>
      </header>

      <div className="magazine-hero">
        <div>
          <small>Watch out for</small>
          <h3>{danger.title}</h3>
        </div>
        <div className="magazine-story-art" aria-hidden="true">
          <img
            src={ASSET_PATHS.dangers[danger.id as keyof typeof ASSET_PATHS.dangers]}
            alt=""
            width="512"
            height="512"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div className="magazine-body">
        <section className="magazine-story-panel">
          <small><span aria-hidden="true">💬</span> Story</small>
          <p>{happenedText}</p>
          <div className="magazine-unsafe-note">
            <img src={ASSET_PATHS.icons.warning} alt="" aria-hidden="true" />
            {unsafe}
          </div>
        </section>

        <section className="magazine-safe-panel">
          <small><img src={ASSET_PATHS.icons.safety} alt="" aria-hidden="true" /> Safe step</small>
          <strong>{safeText}</strong>
          <i className="safe-panel-spotlight" aria-hidden="true" />
        </section>
      </div>

      <div className="magazine-why">
        <span aria-hidden="true">💡</span>
        {why}
      </div>
    </article>
  );
}

export function ChromebookPreview({
  state,
  compact = false,
  revised = false,
  lab = false,
}: {
  state: GameState;
  compact?: boolean;
  revised?: boolean;
  lab?: boolean;
}) {
  const layout =
    revised && state.revisedArea === "layout"
      ? state.revisionTemplate || state.layout || "split-spotlight"
      : state.layout || "split-spotlight";
  return (
    <div
      className={`chromebook-frame ${compact ? "is-compact" : ""} frame-layout-${layout}`}
      data-layout={layout}
    >
      <div className="chromebook-lid">
        <span className="chromebook-camera" aria-hidden="true" />
        <div className="chromebook-screen">
          <MagazinePreview state={state} mini={compact} revised={revised} lab={lab} />
        </div>
        {layout === "story-scroll" ? (
          <span className="scroll-cue" aria-label="Scroll for more">↓</span>
        ) : null}
      </div>
      <div className="chromebook-base" aria-hidden="true"><i /></div>
    </div>
  );
}
