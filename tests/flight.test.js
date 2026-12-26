import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { destination, sections, turnForFlight } from "../src/lib/flight.js";
test("travel starts halfway through each interval and ignores tiny reversals", () => {
  const s = [0, 700, 1500, 2400, 3100, 3600];
  for (let i = 1; i < s.length; i++) {
    const mid = (s[i - 1] + s[i]) / 2;
    assert.equal(destination(s, mid - 1, i - 1, 3600), i - 1);
    assert.equal(destination(s, mid, i - 1, 3600), i);
    assert.equal(destination(s, mid - 4, i, 3600), i);
    assert.equal(destination(s, mid - 13, i, 3600), i - 1);
  }
  assert.equal(destination(s, 0, 5, 3600), 0);
  assert.equal(destination(s, 3600, 0, 3600), 5);
  assert.equal(destination(s, 2320, 1, 3600), 3);
});
test("one caption, amplitude track and recording per landing in each available language", () => {
  for (const [file, lang, prefix] of [
    ["resumeData", "en", ""],
    ["resumeDataHindi", "hi", "hi"],
  ]) {
    const path = "src/" + file + ".json";
    if (!fs.existsSync(path)) continue;
    const { tour } = JSON.parse(fs.readFileSync(path));
    const levels = JSON.parse(fs.readFileSync("src/tour-" + lang + ".json"));
    assert.equal(tour.length, sections.length - 1);
    assert.equal(levels.length, tour.length);
    tour.forEach(({ label, text }, i) => {
      assert.ok(label && text);
      assert.match(levels[i], /^[0-9]+$/);
      const bytes = fs.statSync("public/" + prefix + (i + 3) + ".mp3").size;
      assert.ok(Math.abs(bytes / 12000 - levels[i].length / 20) < 0.35);
    });
  }
});

test("only upward flights turn away and a reversal continues from the current angle", () => {
  for (const t of [0, 0.1, 0.4, 0.7, 1])
    assert.equal(turnForFlight(t, false), 0);
  assert.equal(turnForFlight(0, true), 0);
  assert.equal(turnForFlight(0.5, true), Math.PI);
  assert.equal(turnForFlight(1, true), 0);
  const interrupted = turnForFlight(0.2, true);
  assert.equal(turnForFlight(0, false, interrupted), interrupted);
  assert.equal(turnForFlight(0.4, false, interrupted), 0);
});
