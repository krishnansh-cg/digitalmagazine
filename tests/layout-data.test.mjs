import assert from "node:assert/strict";
import test from "node:test";

import {
  DANGERS,
  LAYOUTS,
  MAGAZINE_TITLES,
  MASCOTS,
  PALETTES,
  getExpectedLayoutResponse,
  getReaderMissedArea,
} from "../src/data/missionData.ts";

function channel(value) {
  const srgb = Number.parseInt(value, 16) / 255;
  return srgb <= 0.04045
    ? srgb / 12.92
    : ((srgb + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  return (
    0.2126 * channel(hex.slice(1, 3)) +
    0.7152 * channel(hex.slice(3, 5)) +
    0.0722 * channel(hex.slice(5, 7))
  );
}

function contrast(first, second) {
  const [bright, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (bright + 0.05) / (dark + 0.05);
}

test("each danger has three short, distinct magazine titles", () => {
  assert.deepEqual(
    Object.keys(MAGAZINE_TITLES).sort(),
    DANGERS.map((danger) => danger.id).sort(),
  );

  for (const danger of DANGERS) {
    const titles = MAGAZINE_TITLES[danger.id];
    assert.equal(titles.length, 3);
    assert.equal(new Set(titles.map((title) => title.id)).size, 3);
    assert.ok(titles.every((title) => title.label.length <= 18));
  }
});

test("identity choices stay curated and palette text remains readable", () => {
  assert.equal(PALETTES.length, 3);
  assert.equal(MASCOTS.length, 3);

  for (const palette of PALETTES) {
    const [main, , paper] = palette.colors;
    assert.ok(contrast(main, paper) >= 4.5, `${palette.label} main text contrast`);
    assert.ok(contrast("#1f1745", paper) >= 4.5, `${palette.label} body text contrast`);
  }
});

test("layouts carry the intended reader-test consequence", () => {
  assert.deepEqual(
    LAYOUTS.map(({ id, consequence }) => ({ id, consequence })),
    [
      { id: "split-spotlight", consequence: "clear" },
      { id: "hero-story", consequence: "small" },
      { id: "story-scroll", consequence: "scroll" },
    ],
  );

  assert.equal(getExpectedLayoutResponse("clear"), "yes");
  assert.equal(getExpectedLayoutResponse("small"), "small");
  assert.equal(getExpectedLayoutResponse("scroll"), "scroll");
});

test("reader evidence explains hidden and small safe steps", () => {
  assert.equal(getReaderMissedArea(true, "scroll"), "Nothing");
  assert.equal(getReaderMissedArea(false, "clear"), "Safe step");
  assert.equal(getReaderMissedArea(false, "small"), "Safe step looked small");
  assert.equal(getReaderMissedArea(false, "scroll"), "Safe step was lower down");
});
