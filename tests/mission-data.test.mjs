import assert from "node:assert/strict";
import test from "node:test";
import { DANGERS } from "../src/data/missionData.ts";

const EXPECTED_TITLES = [
  "Shared password",
  "Unknown game-chat link",
  "Sharing personal details",
  "Meeting an online friend",
];

const REASON_LABELS = [
  "It can happen easily",
  "It can cause harm",
  "It can be hard to notice",
  "Our own reason",
];

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function onlyCorrect(choices, label) {
  const correct = choices.filter((choice) => choice.correct);
  assert.equal(correct.length, 1, `${label} needs one correct choice`);
  return correct[0];
}

test("authors the four required danger paths", () => {
  assert.deepEqual(DANGERS.map((danger) => danger.title), EXPECTED_TITLES);
  assert.equal(new Set(DANGERS.map((danger) => danger.id)).size, 4);
});

test("keeps every danger card short and reviewable", () => {
  for (const danger of DANGERS) {
    assert.ok(wordCount(danger.scene) <= 20, `${danger.title} card is too long`);
    assert.ok(wordCount(danger.scene) >= 8, `${danger.title} card needs a clear situation`);
    assert.deepEqual(danger.reasons.map((reason) => reason.label), REASON_LABELS);
  }
});

test("gives every path a coherent four-block chain", () => {
  for (const danger of DANGERS) {
    assert.ok(danger.scenarios.length >= 3, `${danger.title} needs three scenarios`);
    assert.ok(danger.scenarios.every((scenario) => scenario.correct));
    assert.ok(danger.scenarios.every((scenario) => wordCount(scenario.label) <= 14));

    const unsafe = onlyCorrect(danger.unsafeParts, `${danger.title} unsafe step`);
    const action = onlyCorrect(danger.safeActions, `${danger.title} safe step`);
    const why = onlyCorrect(danger.whyChoices, `${danger.title} why step`);
    const readerAnswer = onlyCorrect(danger.readerChoices, `${danger.title} reader step`);

    assert.ok(unsafe.label.length > 0);
    assert.ok(why.label.length > 0);
    assert.equal(action.vague, undefined);
    assert.equal(readerAnswer.id, action.id, `${danger.title} reader answer must match its safe action`);

    for (const choices of [
      danger.scenarios,
      danger.unsafeParts,
      danger.safeActions,
      danger.whyChoices,
    ]) {
      const labels = choices.map((choice) => choice.label.toLocaleLowerCase());
      assert.equal(new Set(labels).size, labels.length, `${danger.title} has duplicate meaning`);
    }
  }
});

test("keeps vague actions out of every completed message", () => {
  const vaguePhrases = ["be careful", "stay safe", "do the right thing", "make a safe choice"];
  for (const danger of DANGERS) {
    const action = onlyCorrect(danger.safeActions, `${danger.title} safe step`);
    const normalized = action.label.toLocaleLowerCase();
    assert.ok(
      vaguePhrases.every((phrase) => !normalized.includes(phrase)),
      `${danger.title} has a vague correct action`,
    );
    assert.ok(
      /\b(do not|stop|tell|change|show)\b/i.test(action.label),
      `${danger.title} needs a concrete next action`,
    );
    assert.ok(
      danger.safeActions.some((choice) => choice.vague),
      `${danger.title} needs a vague-action teaching check`,
    );
  }
});
