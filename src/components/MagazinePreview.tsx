import { DANGERS, IDENTITIES, MASCOTS, PALETTES } from "@/src/data/missionData";
import type { GameState } from "@/src/game/types";

export function MagazinePreview({ state, mini = false, revised = false }: { state: GameState; mini?: boolean; revised?: boolean }) {
  const danger = DANGERS.find((item) => item.id === state.selectedDanger) ?? DANGERS[0];
  const identity = IDENTITIES.find((item) => item.id === state.magazineIdentity) ?? IDENTITIES[0];
  const palette = PALETTES.find((item) => item.id === state.palette) ?? PALETTES[0];
  const mascot = MASCOTS.find((item) => item.id === state.mascotOrIcon) ?? MASCOTS[0];
  const safe = danger.safeActions.find((item) => item.id === state.safeActionChoice)?.label ?? "Pick a safe step.";
  const why = danger.whyChoices.find((item) => item.id === state.whyItHelpsChoice)?.label ?? "Show why it helps.";
  const unsafe = danger.unsafeParts.find((item) => item.id === state.unsafePartChoice)?.label ?? danger.scene;
  const happened = danger.scenarios.find((item) => item.id === state.storyChoices[0])?.label ?? danger.scene;
  const safeText = revised && state.revisedArea === "safe-step" ? state.afterState : safe;

  return (
    <article
      className={`magazine-preview layout-${state.layout || "steps"} ${mini ? "is-mini" : ""}`}
      style={{ "--mag-main": palette.colors[0], "--mag-pop": palette.colors[1], "--mag-paper": palette.colors[2] } as React.CSSProperties}
      aria-label="Magazine preview"
    >
      <div className="magazine-kicker">{identity.mark} {identity.label}</div>
      <div className="magazine-hero">
        <span className="magazine-danger-icon" aria-hidden="true">{danger.icon}</span>
        <div>
          <small>Watch out for</small>
          <h3>{danger.title}</h3>
        </div>
        <span className="magazine-mascot" aria-hidden="true">{mascot.icon}</span>
      </div>
      <div className="magazine-happened">
        <span aria-hidden="true">💬</span>
        {happened}
      </div>
      <div className="magazine-steps">
        <div className="mag-step mag-unsafe"><b>1</b><span>{unsafe}</span></div>
        <div className="mag-arrow" aria-hidden="true">→</div>
        <div className="mag-step mag-safe"><b>2</b><span>{safeText}</span></div>
      </div>
      <div className="magazine-why"><span aria-hidden="true">💡</span>{why}</div>
    </article>
  );
}
