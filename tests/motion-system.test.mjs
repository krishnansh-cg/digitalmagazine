import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const motion = await readFile(
  new URL("../src/components/Motion.tsx", import.meta.url),
  "utf8",
);
const styles = await readFile(
  new URL("../src/styles/game.css", import.meta.url),
  "utf8",
);
const gameState = await readFile(
  new URL("../src/game/gameState.tsx", import.meta.url),
  "utf8",
);

test("exports the complete Phase 9 motion kit", () => {
  for (const name of [
    "ScreenTransition",
    "FadeSwap",
    "StageIntro",
    "CardReveal",
    "RoleFocus",
    "SuccessPulse",
    "PublishTransition",
    "EvidenceReveal",
    "SignOffStamp",
  ]) {
    assert.match(motion, new RegExp(`export function ${name}`));
  }
});

test("major navigation is guarded and uses native view transitions", () => {
  assert.match(gameState, /transitionLock/);
  assert.match(gameState, /startViewTransition/);
  assert.match(gameState, /dataset\.stageTransition = "exiting"/);
  assert.match(styles, /::view-transition-old\(mission-screen\)/);
  assert.match(styles, /::view-transition-new\(mission-screen\)/);
  assert.match(styles, /data-stage-transition="exiting"/);
});

test("motion stays finite and transform-friendly", () => {
  assert.doesNotMatch(styles, /animation:[^;{}]*\binfinite\b/);
  assert.doesNotMatch(styles, /transition:\s*width\b/);
  assert.match(styles, /transform:\s*scaleX\(var\(--progress-scale/);
});

test("reduced motion keeps a simple fade", () => {
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(styles, /animation-name:\s*reducedFadeIn\s*!important/);
  assert.match(styles, /@keyframes reducedFadeOut/);
});
