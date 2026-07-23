import assert from "node:assert/strict";
import test from "node:test";
import {
  canRetakeSelfie,
  captureSquareFrame,
  requestLocalCamera,
  stopLocalCamera,
} from "../src/utils/camera.ts";

test("camera allowed returns the local stream", async () => {
  const stream = { getTracks: () => [] };
  let requestedConstraints;
  const result = await requestLocalCamera({
    async getUserMedia(constraints) {
      requestedConstraints = constraints;
      return stream;
    },
  });
  assert.equal(result, stream);
  assert.equal(requestedConstraints.audio, false);
  assert.equal(requestedConstraints.video.facingMode, "user");
});

test("camera denied uses the fallback", async () => {
  const result = await requestLocalCamera({
    async getUserMedia() {
      throw new Error("denied");
    },
  });
  assert.equal(result, null);
});

test("camera unavailable uses the fallback", async () => {
  assert.equal(await requestLocalCamera(undefined), null);
});

test("a stalled camera request falls back quickly", async () => {
  const result = await requestLocalCamera(
    { getUserMedia: () => new Promise(() => {}) },
    5,
  );
  assert.equal(result, null);
});

test("stopping the camera closes every track", () => {
  let stopped = 0;
  stopLocalCamera({
    getTracks() {
      return [{ stop: () => stopped++ }, { stop: () => stopped++ }];
    },
  });
  assert.equal(stopped, 2);
});

test("selfie capture makes one centered square image", () => {
  const calls = [];
  const canvas = {
    width: 0,
    height: 0,
    getContext() {
      return {
        translate: (...args) => calls.push(["translate", ...args]),
        scale: (...args) => calls.push(["scale", ...args]),
        drawImage: (...args) => calls.push(["drawImage", ...args]),
      };
    },
    toDataURL: (type, quality) => `data:${type};quality=${quality}`,
  };
  const video = { videoWidth: 800, videoHeight: 600 };
  const image = captureSquareFrame(video, 240, () => canvas);
  assert.equal(image, "data:image/jpeg;quality=0.78");
  assert.equal(canvas.width, 240);
  assert.equal(canvas.height, 240);
  assert.deepEqual(calls[2].slice(2), [100, 0, 600, 600, 0, 0, 240, 240]);
});

test("only one selfie retake is allowed", () => {
  assert.equal(canRetakeSelfie(0), false);
  assert.equal(canRetakeSelfie(1), true);
  assert.equal(canRetakeSelfie(2), false);
});
