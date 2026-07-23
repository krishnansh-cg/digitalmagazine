import assert from "node:assert/strict";
import test from "node:test";

import { DANGERS } from "../src/data/missionData.ts";
import { REVISION_CONTENT } from "../src/data/revisionData.ts";
import {
  buildReaderEvidence,
  isDiagnosisSupported,
} from "../src/game/readerEvidence.ts";

function basePath(danger, overrides = {}) {
  const story = danger.scenarios.find((choice) => !choice.overlySpecific);
  const action = danger.safeActions.find((choice) => choice.correct);
  const response = danger.readerChoices.find((choice) => choice.correct);
  return {
    danger,
    storyChoiceId: story.id,
    safeActionChoiceId: action.id,
    layoutConsequence: "clear",
    readerResponse: response.id,
    readerEase: "yes",
    readerReason: "easy-find",
    seconds: 3,
    ...overrides,
  };
}

function evidenceFor(danger, problem) {
  if (problem === "words-problem") {
    const vague = danger.safeActions.find((choice) => choice.vague);
    return buildReaderEvidence(
      basePath(danger, { safeActionChoiceId: vague.id }),
    );
  }
  if (problem === "example-problem") {
    const specific = danger.scenarios.find((choice) => choice.overlySpecific);
    return buildReaderEvidence(
      basePath(danger, { storyChoiceId: specific.id }),
    );
  }
  return buildReaderEvidence(
    basePath(danger, { layoutConsequence: "scroll" }),
  );
}

test("each diagnosis needs its matching strongest evidence card", () => {
  const problems = [
    "words-problem",
    "example-problem",
    "layout-problem",
  ];
  for (const danger of DANGERS) {
    for (const problem of problems) {
      const evidence = evidenceFor(danger, problem);
      assert.equal(evidence.primaryProblem, problem);
      assert.equal(
        isDiagnosisSupported(
          evidence,
          problem,
          evidence.strongestCardIndex,
        ),
        true,
      );
      assert.equal(
        isDiagnosisSupported(
          evidence,
          problems.find((candidate) => candidate !== problem),
          evidence.strongestCardIndex,
        ),
        false,
      );
      assert.equal(
        isDiagnosisSupported(
          evidence,
          problem,
          (evidence.strongestCardIndex + 1) % evidence.cards.length,
        ),
        false,
      );
    }
  }
});

test("revision choices are short, concrete, and available for every danger", () => {
  for (const danger of DANGERS) {
    const revision = REVISION_CONTENT[danger.id];
    assert.ok(revision, `Missing revision choices for ${danger.id}`);
    assert.equal(revision.wordFixes.length, 3);
    assert.equal(revision.exampleFixes.length, 3);
    assert.ok(
      revision.wordFixes.every((choice) =>
        /\b(do not|stop|tell|show|change|ask|leave|close|stay)\b/i.test(
          choice.label,
        ),
      ),
    );
    assert.ok(
      [...revision.wordFixes, ...revision.exampleFixes].every(
        (choice) => choice.label.trim().split(/\s+/).length <= 14,
      ),
    );
  }
});

test("one authored cause produces one diagnosis on all danger paths", () => {
  for (const danger of DANGERS) {
    const diagnoses = [
      evidenceFor(danger, "words-problem").primaryProblem,
      evidenceFor(danger, "example-problem").primaryProblem,
      evidenceFor(danger, "layout-problem").primaryProblem,
    ];
    assert.deepEqual(diagnoses, [
      "words-problem",
      "example-problem",
      "layout-problem",
    ]);
  }
});
