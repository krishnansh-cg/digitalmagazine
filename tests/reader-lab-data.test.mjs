import assert from "node:assert/strict";
import test from "node:test";

import { DANGERS } from "../src/data/missionData.ts";
import {
  buildReaderEvidence,
  getPrimaryReaderProblem,
} from "../src/game/readerEvidence.ts";

function authoredPath(danger, overrides = {}) {
  const clearStory = danger.scenarios.find((choice) => !choice.overlySpecific);
  const clearAction = danger.safeActions.find((choice) => choice.correct);
  const correctResponse = danger.readerChoices.find((choice) => choice.correct);
  return {
    danger,
    storyChoiceId: clearStory.id,
    safeActionChoiceId: clearAction.id,
    layoutConsequence: "clear",
    readerResponse: correctResponse.id,
    readerEase: "yes",
    readerReason: "easy-find",
    ...overrides,
  };
}

function member(danger, overrides = {}) {
  const correctResponse = danger.readerChoices.find((choice) => choice.correct);
  return {
    name: "Reader",
    avatar: "fox",
    avatarType: "cartoon",
    readerResponse: correctResponse.id,
    readerEase: "yes",
    readerReason: "easy-find",
    seconds: 4,
    ...overrides,
  };
}

function evidenceInput(danger, overrides = {}) {
  const clearStory = danger.scenarios.find((choice) => !choice.overlySpecific);
  const clearAction = danger.safeActions.find((choice) => choice.correct);
  return {
    danger,
    storyChoiceId: clearStory.id,
    safeActionChoiceId: clearAction.id,
    layoutConsequence: "clear",
    members: [member(danger)],
    ...overrides,
  };
}

test("authors one short near-transfer challenge for every danger", () => {
  for (const danger of DANGERS) {
    const scenarioWords = danger.readerScenario.prompt.trim().split(/\s+/);
    assert.ok(scenarioWords.length <= 16, `${danger.title} transfer scene is too long`);
    assert.equal(
      danger.readerScenario.question,
      `What should ${danger.readerScenario.character} do?`,
    );
    assert.notEqual(danger.readerScenario.prompt, danger.scene);
    assert.ok(
      danger.scenarios.every(
        (scenario) => scenario.label !== danger.readerScenario.prompt,
      ),
    );
    assert.equal(danger.readerChoices.length, 3);
    assert.equal(
      danger.readerChoices.filter((choice) => choice.correct).length,
      1,
    );
  }
});

test("clear messages create successful reader evidence on every path", () => {
  for (const danger of DANGERS) {
    const members = [member(danger), member(danger), member(danger)];
    const evidence = buildReaderEvidence(evidenceInput(danger, { members }));
    assert.equal(evidence.primaryProblem, "worked");
    assert.equal(evidence.wasCorrect, true);
    assert.equal(evidence.cards.length, members.length);
    assert.ok(evidence.cards.every((card) => card.status === "Got it"));
  }
});

test("vague wording maps only to the words problem", () => {
  for (const danger of DANGERS) {
    const vague = danger.safeActions.find((choice) => choice.vague);
    const input = authoredPath(danger, {
      safeActionChoiceId: vague.id,
      layoutConsequence: "scroll",
    });
    assert.equal(getPrimaryReaderProblem(input), "words-problem");
  }
});

test("overly specific stories map only to the example problem", () => {
  for (const danger of DANGERS) {
    const specific = danger.scenarios.find((choice) => choice.overlySpecific);
    const input = authoredPath(danger, { storyChoiceId: specific.id });
    assert.equal(getPrimaryReaderProblem(input), "example-problem");
  }
});

test("hidden and small safe steps map only to the layout problem", () => {
  for (const danger of DANGERS) {
    assert.equal(
      getPrimaryReaderProblem(
        authoredPath(danger, { layoutConsequence: "small" }),
      ),
      "layout-problem",
    );
    assert.equal(
      getPrimaryReaderProblem(
        authoredPath(danger, { layoutConsequence: "scroll" }),
      ),
      "layout-problem",
    );
  }
});

test("confused responses still produce one deterministic diagnosis", () => {
  for (const danger of DANGERS) {
    const incorrect = danger.readerChoices.find((choice) => !choice.correct);
    const input = evidenceInput(danger, {
      members: [
        member(danger, {
          readerResponse: incorrect.id,
          readerEase: "unsure",
          readerReason: "example-different",
        }),
      ],
    });
    const first = buildReaderEvidence(input);
    const second = buildReaderEvidence(input);
    assert.deepEqual(first, second);
    assert.equal(first.primaryProblem, "example-problem");
    assert.equal(first.wasCorrect, false);
    assert.ok(first.cards.some((card) => card.status === "Missed it"));
    assert.ok(
      first.cards.every(
        (card) => card.reason.trim().split(/\s+/).length <= 8,
      ),
    );
  }
});

test("primary problem is decided by majority vote across reader team members", () => {
  const danger = DANGERS[0];
  const members = [
    member(danger, { name: "A", readerEase: "confusing", readerReason: "words-unclear" }),
    member(danger, { name: "B", readerEase: "confusing", readerReason: "words-unclear" }),
    member(danger, { name: "C", readerEase: "unsure", readerReason: "example-different" }),
  ];
  const evidence = buildReaderEvidence(evidenceInput(danger, { members }));
  assert.equal(evidence.primaryProblem, "words-problem");
});

test("a tied vote breaks toward the higher-priority problem type", () => {
  const danger = DANGERS[0];
  const members = [
    member(danger, { name: "A", readerEase: "confusing", readerReason: "words-unclear" }),
    member(danger, { name: "B", readerEase: "unsure", readerReason: "example-different" }),
  ];
  const evidence = buildReaderEvidence(evidenceInput(danger, { members }));
  assert.equal(evidence.primaryProblem, "words-problem");
});

test("strongestCardIndex points at the first missed card, not always card 0", () => {
  const danger = DANGERS[0];
  const incorrectResponse = danger.readerChoices.find((choice) => !choice.correct);
  const members = [
    member(danger, { name: "A" }),
    member(danger, {
      name: "B",
      readerResponse: incorrectResponse.id,
      readerEase: "unsure",
      readerReason: "hard-find",
    }),
    member(danger, { name: "C" }),
  ];
  const evidence = buildReaderEvidence(evidenceInput(danger, { members }));
  assert.equal(evidence.cards[1].status, "Missed it");
  assert.equal(evidence.strongestCardIndex, 1);
});
