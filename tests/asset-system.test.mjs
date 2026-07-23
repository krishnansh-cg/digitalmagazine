import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const manifestPath = path.join(root, "src/assets/assetManifest.ts");

test("every catalogued Phase 8 asset exists", async () => {
  const manifest = await readFile(manifestPath, "utf8");
  const publicPaths = [
    ...new Set(
      [...manifest.matchAll(/"(\/assets\/mission\/[^"]+\.(?:webp|svg))"/g)].map(
        (match) => match[1],
      ),
    ),
  ];

  assert.equal(publicPaths.length, 36);
  await Promise.all(
    publicPaths.map(async (publicPath) => {
      const info = await stat(path.join(root, "public", publicPath));
      assert.ok(info.size > 100, `${publicPath} should not be empty`);
    }),
  );
});

test("generated WebP art stays Chromebook-light", async () => {
  const manifest = await readFile(manifestPath, "utf8");
  const webpPaths = [
    ...new Set(
      [...manifest.matchAll(/"(\/assets\/mission\/[^"]+\.webp)"/g)].map(
        (match) => match[1],
      ),
    ),
  ];
  let totalBytes = 0;
  for (const publicPath of webpPaths) {
    totalBytes += (await stat(path.join(root, "public", publicPath))).size;
  }

  assert.equal(webpPaths.length, 22);
  assert.ok(totalBytes < 700 * 1024, `WebP payload is ${(totalBytes / 1024).toFixed(1)} KiB`);
});

test("the art bible defines the full visual contract", async () => {
  const bible = await readFile(path.join(root, "src/assets/ART_BIBLE.md"), "utf8");
  const normalizedBible = bible.replaceAll("-", " ");
  for (const topic of [
    "Visual style",
    "Colour language",
    "Perspective",
    "Light direction",
    "Edge treatment",
    "Character proportions",
    "Texture level",
    "Depth treatment",
    "Shadow style",
    "Background density",
    "Transparent asset rules",
    "Image dimensions",
    "Naming convention",
  ]) {
    assert.match(normalizedBible, new RegExp(topic, "i"), `Missing ${topic}`);
  }
});
