import test from "node:test";
import assert from "node:assert/strict";
import { mapPitch, parseKey, keyName, validateBpmRange } from "../lib/pitch.ts";

test("matches 112 BPM F# minor reference", () => {
  const parsed = parseKey("F#m");
  assert.deepEqual(mapPitch(112, 120, 150, parsed.key).map(r => [r.semitones, r.bpm.toFixed(4), r.approx_key]), [
    [2, "125.7157", "G#m"], [3, "133.1912", "Am"], [4, "141.1112", "A#m"], [5, "149.5021", "Bm"]
  ]);
});
test("preserves enharmonic equivalence and flat display", () => {
  const parsed = parseKey("G♭ minor");
  assert.equal(parsed.key.root, 6);
  assert.equal(parsed.notation, "flat");
  assert.equal(mapPitch(112, 120, 150, parsed.key, parsed.notation)[0].approx_key, "Abm");
  assert.equal(keyName(parseKey("B#maj").key, "sharp"), "C");
  assert.equal(keyName(parseKey("Cb major").key, "flat"), "B");
});
test("negative shifts wrap across multiple octaves", () => {
  const rows = mapPitch(120, 30, 480, parseKey("Cm").key);
  assert.equal(rows.length, 49);
  assert.equal(rows[0].approx_key, "Cm");
  assert.equal(rows[1].approx_key, "C#m");
  assert.equal(rows[24].bpm.toFixed(4), "120.0000");
  assert.equal(rows.at(-1).bpm, 480);
});
test("invalid inputs and inverted ranges are rejected", () => {
  for (const base of [0, -1, Infinity, NaN]) assert.ok(validateBpmRange(base, 120, 150));
  assert.ok(validateBpmRange(85, 150, 120));
  assert.deepEqual(mapPitch(85, 150, 120, null), []);
});
test("optional key and empty candidate range", () => {
  assert.equal(mapPitch(100, 100, 100, null)[0].approx_key, "unknown");
  assert.deepEqual(mapPitch(100, 401, 500, null), []);
});
