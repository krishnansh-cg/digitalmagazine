"use client";

/* eslint-disable @next/next/no-img-element -- Layout thumbnails are tiny local SVG assets. */
import { ChromebookPreview } from "@/src/components/MagazinePreview";
import { PrimaryButton } from "@/src/components/PrimaryButton";
import {
  LAYOUTS,
  MASCOTS,
  PALETTES,
  getMagazineTitles,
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

export function LayoutLabScreen() {
  const { state, danger, dispatch } = useMission();
  const titles = getMagazineTitles(danger.id);
  const customTitle = state.magazineIdentity.startsWith(CUSTOM_PREFIX)
    ? state.magazineIdentity.slice(CUSTOM_PREFIX.length)
    : "";
  const identityReady =
    Boolean(state.magazineIdentity) &&
    (!state.magazineIdentity.startsWith(CUSTOM_PREFIX) || customTitle.trim().length >= 2);
  const complete =
    identityReady &&
    Boolean(state.palette) &&
    Boolean(state.mascotOrIcon) &&
    Boolean(state.layout) &&
    Boolean(state.layoutResponse);

  return (
    <section className="game-screen layout-lab-screen">
      <header className="screen-heading">
        <span className="eyebrow">Designer turn</span>
        <h1>Pick a look.</h1>
        <p>Find the safe step.</p>
      </header>

      <div className="screen-content">
        <div className="layout-lab">
          <aside className="identity-controls">
            <ControlGroup label="Magazine name" className="title-control">
              <div className="title-options">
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
              </div>
              {state.magazineIdentity.startsWith(CUSTOM_PREFIX) ? (
                <label className="custom-magazine-title">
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
            </ControlGroup>

            <ControlGroup label="Colors">
              <div className="palette-options">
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
            </ControlGroup>

            <ControlGroup label="Icon">
              <div className="mascot-options">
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
            </ControlGroup>
          </aside>

          <section className="layout-preview-lab">
            <div className="layout-picker">
              <small>Pick a layout.</small>
              <div>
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
            </div>

            <ChromebookPreview state={state} lab />

            {state.layout ? (
              <div className="layout-check">
                <b>Find the safe step.</b>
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
          </section>
        </div>
      </div>

      <footer className="screen-footer">
        <PrimaryButton disabled={!complete} onClick={() => dispatch({ type: "NEXT_STAGE" })}>
          READY TO PUBLISH
        </PrimaryButton>
      </footer>
    </section>
  );
}

function ControlGroup({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`identity-control-group ${className}`}>
      <h2>{label}</h2>
      {children}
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
