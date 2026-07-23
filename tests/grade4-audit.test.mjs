import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DANGERS, ROLES } from "../src/data/missionData.ts";
import { RETEST_CONTENT } from "../src/data/retestData.ts";

const SCREEN_FILES = [
  "GameScreens.tsx",
  "TeamSetupScreen.tsx",
  "CreateScreens.tsx",
  "LayoutLabScreen.tsx",
  "ReaderLabScreens.tsx",
  "DiagnosisRevisionScreens.tsx",
  "LearningLoopScreens.tsx",
];

const screenSources = await Promise.all(
  SCREEN_FILES.map((file) =>
    readFile(new URL(`../src/screens/${file}`, import.meta.url), "utf8"),
  ),
);
const allScreens = screenSources.join("\n");
const motion = await readFile(
  new URL("../src/components/Motion.tsx", import.meta.url),
  "utf8",
);
const styles = await readFile(
  new URL("../src/styles/game.css", import.meta.url),
  "utf8",
);

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function literalValues(source, pattern) {
  return [...source.matchAll(pattern)].map((match) => match[1].trim());
}

test("keeps authored situations short for slow readers", () => {
  for (const danger of DANGERS) {
    const situations = [
      danger.scene,
      danger.readerScenario.prompt,
      ...danger.scenarios.map((scenario) => scenario.label),
      ...RETEST_CONTENT[danger.id].scenarios.map((scenario) => scenario.prompt),
    ];

    for (const situation of situations) {
      assert.ok(
        wordCount(situation) <= 20,
        `${danger.title} situation is too long: "${situation}"`,
      );
    }
  }
});

test("keeps four fixed roles with one short job each", () => {
  assert.deepEqual(
    ROLES.map((role) => role.label),
    ["Researcher", "Writer", "Designer", "Reader-Test Runner"],
  );
  assert.equal(ROLES.length, 4);
  for (const role of ROLES) {
    assert.ok(wordCount(role.description) <= 5, `${role.label} description is too long`);
  }
});

test("keeps literal screen instructions under ten words", () => {
  const instructions = literalValues(allScreens, /\binstruction="([^"]+)"/g);
  assert.ok(instructions.length >= 15, "expected the main screen instructions");
  for (const instruction of instructions) {
    assert.ok(
      wordCount(instruction) <= 10,
      `instruction is too long: "${instruction}"`,
    );
  }
});

test("keeps literal Swifty prompts to one short sentence", () => {
  const prompts = literalValues(allScreens, /<SwiftyPrompt[^>]*>([^<{]+)<\/SwiftyPrompt>/g);
  assert.ok(prompts.length >= 3, "expected Swifty prompts");
  for (const prompt of prompts) {
    assert.ok(wordCount(prompt) <= 10, `Swifty prompt is too long: "${prompt}"`);
    assert.ok((prompt.match(/[.!?]/g) ?? []).length <= 1, `Swifty prompt has two sentences: "${prompt}"`);
  }
});

test("keeps literal primary actions compact", () => {
  const labels = literalValues(
    allScreens,
    /<PrimaryButton\b[^>]*>\s*([^<{]+?)\s*<\/PrimaryButton>/gs,
  ).filter((label) => !/[=">]/.test(label));
  assert.ok(labels.length >= 4, "expected literal primary action labels");
  for (const label of labels) {
    assert.ok(wordCount(label) <= 4, `primary action is too long: "${label}"`);
  }
});

test("preserves the learning locks and progressive reflection", () => {
  assert.match(allScreens, /reviewedCount\s*>=\s*2/);
  assert.match(allScreens, /editingSentence/);
  assert.match(allScreens, /aria-expanded=\{editingSentence\}/);
  assert.match(allScreens, /maxLength=\{120\}/);
});

test("adds keyboard focus continuity and non-colour selection cues", () => {
  assert.match(motion, /focusNewHeading/);
  assert.match(motion, /querySelector<[^>]+>\("h1"\)/);
  assert.match(allScreens, /aria-pressed=/);
  assert.match(allScreens, /selection-mark/);
  assert.match(styles, /\.selection-mark/);
  assert.match(styles, /min-height:\s*44px/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
});
