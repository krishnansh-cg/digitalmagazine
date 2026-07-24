"use client";

/* eslint-disable @next/next/no-img-element -- Layout thumbnails are tiny local SVG assets. */
import { useState } from "react";
import { ChromebookPreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import {
  LAYOUTS,
  MASCOTS,
  PALETTES,
  getMagazineTitles,
  turnEyebrow,
} from "@/src/data/missionData";
import type { LayoutResponse } from "@/src/game/types";
import { useMission } from "@/src/hooks/useMission";
import { ASSET_PATHS } from "@/src/assets/assetManifest";

const CUSTOM_PREFIX = "custom:";
const TITLE_LIMIT = 18;

const LAYOUT_RESPONSES: Array<{
  id: Exclude<LayoutResponse, "">;
  label: string;
  icon: string;
}> = [
  { id: "yes", label: "Yes", icon: "✓" },
  { id: "small", label: "Too small", icon: "🔍" },
  { id: "scroll", label: "Needs scrolling", icon: "↕" },
];

type Step = "name" | "colors" | "icon" | "layout";
const STEPS: Step[] = ["name", "colors", "icon", "layout"];

const STEP_COPY: Record<Step, { title: string; subtitle: string }> = {
  name: { title: "Name it.", subtitle: "Pick a magazine name." },
  colors: { title: "Pick colors.", subtitle: "Set the mood." },
  icon: { title: "Pick an icon.", subtitle: "Give it a mascot." },
  layout: { title: "Pick a layout.", subtitle: "Find the safe step." },
};

export function LayoutLabScreen() {
  const { state, danger, dispatch } = useMission();
  const titles = getMagazineTitles(danger.id);
  const customTitle = state.magazineIdentity.startsWith(CUSTOM_PREFIX)
    ? state.magazineIdentity.slice(CUSTOM_PREFIX.length)
    : "";
  const identityReady =
    Boolean(state.magazineIdentity) &&
    (!state.magazineIdentity.startsWith(CUSTOM_PREFIX) || customTitle.trim().length >= 2);

  const [step, setStep] = useState<Step>(() => {
    if (!identityReady) return "name";
    if (!state.palette) return "colors";
    if (!state.mascotOrIcon) return "icon";
    return "layout";
  });

  const complete =
    identityReady &&
    Boolean(state.palette) &&
    Boolean(state.mascotOrIcon) &&
    Boolean(state.layout) &&
    Boolean(state.layoutResponse);

  const stepIndex = STEPS.indexOf(step);
  const stepReady =
    step === "name"
      ? identityReady
      : step === "colors"
        ? Boolean(state.palette)
        : step === "icon"
          ? Boolean(state.mascotOrIcon)
          : complete;

  const goNext = () => {
    if (step === "layout") {
      dispatch({ type: "NEXT_STAGE" });
      return;
    }
    setStep(STEPS[stepIndex + 1]);
  };

  const goBack = () => {
    if (stepIndex === 0) return;
    setStep(STEPS[stepIndex - 1]);
  };

  const copy = STEP_COPY[step];

  return (
    <section className="game-screen layout-lab-screen">
      <header className="screen-heading">
        <span className="eyebrow">{turnEyebrow(state.teamMembers, "designer")}</span>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <div className="screen-content">
        <div className="design-wizard">
          <div className="design-canvas">
            <ChromebookPreview state={state} lab />
          </div>

          <div className="design-panel">
            {step === "name" ? (
              <div className="design-options" data-testid="design-step-name">
                {titles.map((title) => (
                  <button
                    key={title.id}
                    className={state.magazineIdentity === title.id ? "is-selected" : ""}
                    onClick={() =>
                      dispatch({
                        type: "SET_FIELD",
                        field: "magazineIdentity",
                        value: title.id,
                      })
                    }
                    aria-pressed={state.magazineIdentity === title.id}
                    data-testid={`identity-${title.id}`}
                  >
                    <span aria-hidden="true">{title.mark}</span>
                    {title.label}
                    <i className="selection-mark" aria-hidden="true">✓</i>
                  </button>
                ))}
                <button
                  className={state.magazineIdentity.startsWith(CUSTOM_PREFIX) ? "is-selected" : ""}
                  onClick={() =>
                    dispatch({
                      type: "SET_FIELD",
                      field: "magazineIdentity",
                      value: CUSTOM_PREFIX,
                    })
                  }
                  aria-pressed={state.magazineIdentity.startsWith(CUSTOM_PREFIX)}
                  data-testid="identity-custom"
                >
                  <span aria-hidden="true">✎</span>
                  Our title
                  <i className="selection-mark" aria-hidden="true">✓</i>
                </button>
                {state.magazineIdentity.startsWith(CUSTOM_PREFIX) ? (
                  <label className="custom-magazine-title is-standalone">
                    <span>Title</span>
                    <input
                      value={customTitle}
                      maxLength={TITLE_LIMIT}
                      onChange={(event) =>
                        dispatch({
                          type: "SET_FIELD",
                          field: "magazineIdentity",
                          value: `${CUSTOM_PREFIX}${event.target.value.slice(0, TITLE_LIMIT)}`,
                        })
                      }
                      placeholder="Short title"
                      autoFocus
                    />
                    <small>{customTitle.length}/{TITLE_LIMIT}</small>
                  </label>
                ) : null}
              </div>
            ) : null}

            {step === "colors" ? (
              <div className="design-options design-options-colors" data-testid="design-step-colors">
                {PALETTES.map((palette) => (
                  <button
                    key={palette.id}
                    className={state.palette === palette.id ? "is-selected" : ""}
                    onClick={() =>
                      dispatch({ type: "SET_FIELD", field: "palette", value: palette.id })
                    }
                    aria-label={palette.label}
                    aria-pressed={state.palette === palette.id}
                    data-testid={`palette-${palette.id}`}
                  >
                    <span className="palette-swatch" aria-hidden="true">
                      {palette.colors.map((color) => (
                        <i key={color} style={{ background: color }} />
                      ))}
                    </span>
                    <b>{palette.label}</b>
                    <i className="selection-mark" aria-hidden="true">✓</i>
                  </button>
                ))}
              </div>
            ) : null}

            {step === "icon" ? (
              <div className="design-options design-options-icon" data-testid="design-step-icon">
                {MASCOTS.map((mascot) => (
                  <button
                    key={mascot.id}
                    className={state.mascotOrIcon === mascot.id ? "is-selected" : ""}
                    onClick={() =>
                      dispatch({
                        type: "SET_FIELD",
                        field: "mascotOrIcon",
                        value: mascot.id,
                      })
                    }
                    aria-pressed={state.mascotOrIcon === mascot.id}
                    data-testid={`mascot-${mascot.id}`}
                  >
                    <span aria-hidden="true">{mascot.icon}</span>
                    <b>{mascot.label}</b>
                    <i className="selection-mark" aria-hidden="true">✓</i>
                  </button>
                ))}
              </div>
            ) : null}

            {step === "layout" ? (
              <div className="design-options design-options-layout" data-testid="design-step-layout">
                <div className="layout-picker-grid">
                  {LAYOUTS.map((layout) => (
                    <button
                      key={layout.id}
                      className={state.layout === layout.id ? "is-selected" : ""}
                      onClick={() => dispatch({ type: "SELECT_LAYOUT", layoutId: layout.id })}
                      aria-pressed={state.layout === layout.id}
                      data-testid={`layout-${layout.id}`}
                    >
                      <LayoutGlyph layoutId={layout.id} />
                      <b>{layout.label}</b>
                      <i className="selection-mark" aria-hidden="true">✓</i>
                    </button>
                  ))}
                </div>

                {state.layout ? (
                  <div className="layout-check">
                    <b>Can readers see the safe step?</b>
                    <div>
                      {LAYOUT_RESPONSES.map((response) => (
                        <button
                          key={response.id}
                          className={state.layoutResponse === response.id ? "is-selected" : ""}
                          onClick={() =>
                            dispatch({
                              type: "SET_FIELD",
                              field: "layoutResponse",
                              value: response.id,
                            })
                          }
                          aria-pressed={state.layoutResponse === response.id}
                        >
                          <span aria-hidden="true">{response.icon}</span>
                          {response.label}
                          <i className="selection-mark" aria-hidden="true">✓</i>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <footer className="screen-footer">
        <div className="wizard-nav">
          {stepIndex > 0 ? (
            <button className="secondary-button" type="button" onClick={goBack}>
              Back
            </button>
          ) : null}
          <PrimaryButton disabled={!stepReady} onClick={goNext}>
            {step === "layout" ? "READY TO PUBLISH" : "Next"}
          </PrimaryButton>
        </div>
      </footer>
    </section>
  );
}

function LayoutGlyph({ layoutId }: { layoutId: string }) {
  const source = ASSET_PATHS.layouts[layoutId as keyof typeof ASSET_PATHS.layouts];
  return (
    <img
      className={`layout-glyph glyph-${layoutId}`}
      src={source}
      alt=""
      aria-hidden="true"
      width="160"
      height="96"
    />
  );
}
