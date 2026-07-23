import assert from "node:assert/strict";
import test from "node:test";

import { DANGERS } from "../src/data/missionData.ts";
import {
  REFLECTION_PARTS,
  RETEST_CONTENT,
  RETEST_REASONS,
} from "../src/data/retestData.ts";
import {
  buildReflectionSentence,
  calculateFinalTier,
  getComparisonCopy,
  isRetestImproved,
} from "../src/game/completion.ts";

function evidence(problem) {
  return {
    choiceLabel: "A reader choice",
    wasCorrect: false,
    seconds: 4,
    missedArea: "safe step",
    layoutConsequence: "clear",
    ease: "confusing",
    reason: "A clear clue",
    primaryProblem: problem,
    strongestCardIndex: 0,
    cards: [],
  };
}

test("every danger has two short, distinct retest situations", () => {
  for (const danger of DANGERS) {
    const content = RETEST_CONTENT[danger.id];
    assert.ok(content, `Missing retest content for ${danger.id}`);
    assert.equal(content.scenarios.length, 2);
    assert.notEqual(content.scenarios[0].prompt, content.scenarios[1].prompt);
    for (const scenario of content.scenarios) {
      assert.equal(scenario.question, "What should the child do?");
      assert.ok(
        scenario.prompt.trim().split(/\s+/).length <= 16,
        `Retest prompt is too long: ${scenario.prompt}`,
      );
      assert.notEqual(scenario.prompt, danger.readerScenario.prompt);
    }
  }
});

test("retest improvement needs a safe answer, confidence, and matching clue", () => {
  const cases = [
    ["words", "words-problem", "clear-action"],
    ["example", "example-problem", "new-example"],
    ["layout", "layout-problem", "found-step"],
  ];
  for (const [area, problem, reason] of cases) {
    const base = {
      evidence: evidence(problem),
      area,
      wasCorrect: true,
      confidence: "sure",
      reason,
    };
    assert.equal(isRetestImproved(base), true);
    assert.equal(isRetestImproved({ ...base, wasCorrect: false }), false);
    assert.equal(isRetestImproved({ ...base, confidence: "unsure" }), false);
    const wrongReason = RETEST_REASONS[area].find(
      (choice) => choice.id !== reason,
    ).id;
    assert.equal(isRetestImproved({ ...base, reason: wrongReason }), false);
  }
});

test("comparison copy never claims improvement after an unsuccessful retest", () => {
  const copy = getComparisonCopy("words", {
    response: "wrong",
    wasCorrect: false,
    confidence: "unsure",
    reason: "guessed",
    attempt: 1,
    improved: false,
  });
  assert.equal(copy, "The safe action was still missed.");
  assert.doesNotMatch(copy, /more|now|improved/i);
});

test("all three positive completion tiers remain reachable", () => {
  assert.equal(
    calculateFinalTier({
      improved: true,
      retestAttempts: 1,
      diagnosisAttempts: 1,
      hintUse: 0,
    }),
    "Lead Editors",
  );
  assert.equal(
    calculateFinalTier({
      improved: true,
      retestAttempts: 2,
      diagnosisAttempts: 3,
      hintUse: 1,
    }),
    "Staff Writers",
  );
  assert.equal(
    calculateFinalTier({
      improved: false,
      retestAttempts: 2,
      diagnosisAttempts: 2,
      hintUse: 0,
    }),
    "Cub Reporters",
  );
});

test("reflection builder creates the required sentence for each fix area", () => {
  for (const area of ["words", "example", "layout"]) {
    const sentence = buildReflectionSentence(area, area, area);
    const changed = REFLECTION_PARTS.changed.find((part) => part.id === area);
    const because = REFLECTION_PARTS.because.find((part) => part.id === area);
    const after = REFLECTION_PARTS.after.find((part) => part.id === area);
    assert.equal(
      sentence,
      `We changed ${changed.label} because readers ${because.label}. After our change, ${after.label}.`,
    );
  }
});
