import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { destination, sections, turnForFlight, flightPose } from "../src/lib/flight.js";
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

test("launch, mirrored bank and impact settle at the exact landing", () => {
  const a = { x: 200, y: 300, scale: 1 };
  const b = { x: 800, y: 650, scale: 1 / 3 };
  const sample = (t) => flightPose(t, a, b, 1000, 800, false);
  assert.ok(sample(0.15).y < a.y);
  assert.ok(sample(0.82).settle > 0.99);
  for (const t of [0, 0.18, 0.35, 0.55, 0.82, 1]) {
    const mirror = flightPose(t, {...a, x: 800}, {...b, x: 200}, 1000, 800, false);
    assert.ok(Math.abs(sample(t).x + mirror.x - 1000) < 1e-6);
    assert.equal(sample(t).lean, -mirror.lean);
  }
  const end = sample(1);
  assert.ok(Math.abs(end.x - b.x) < 1e-6 && Math.abs(end.scale - b.scale) < 1e-6);
  assert.equal(end.y, b.y);
  assert.equal(end.settle + end.lift, 0);
});

test("an offscreen launch clears the header and loops inward on mobile", () => {
  const mid = flightPose(0.43, {x:300,y:-120,scale:1}, {x:300,y:180,scale:1/3}, 360, 720, false);
  assert.ok(mid.y > 100 && mid.x < 250);
});

test("a descending loop crosses the viewport and turns into each leg", () => {
  for (const width of [360, 768, 1440, 1920]) {
    for (const sign of [-1, 1]) {
      const start = { x: width * (sign > 0 ? 0.18 : 0.82), y: 185, scale: 1 / 3 };
      const end = { ...start, y: 525 };
      const sample = t => flightPose(t, start, end, width, 800, false);
      const yaw = t => turnForFlight(t, false, 0, sample(t).profile);
      assert.ok(Math.abs(sample(0.44).x - start.x) > width * 0.55);
      assert.equal(yaw(0.28), sign * Math.PI / 2);
      assert.equal(yaw(0.6), -sign * Math.PI / 2);
      assert.equal(Math.abs(yaw(0.82)), 0);
      for (let i = 0; i <= 100; i++) {
        const { x } = sample(i / 100);
        assert.ok(x >= 0 && x <= width);
      }
    }
  }
});

test("an interrupted leftward flight turns through the nearest back view", () => {
  assert.equal(turnForFlight(0, true, -Math.PI / 2), -Math.PI / 2);
  assert.equal(turnForFlight(0.5, true, -Math.PI / 2), -Math.PI);
  assert.equal(Math.abs(turnForFlight(1, true, -Math.PI / 2)), 0);
});

test("return-to-home flies upward, crosses high and lands in a controlled descent", () => {
  const from = { x: 220, y: 610, scale: 1 / 3 };
  const to = { x: 740, y: 410, scale: 1 };
  const pose = (t) => flightPose(t, from, to, 1000, 800, true, true);
  assert.equal(pose(0).x, from.x);
  assert.equal(pose(0).y, from.y);
  assert.ok(pose(0.2).y < from.y - 100, "the first beat should climb visibly");
  assert.ok(pose(0.55).y < to.y - 80, "the traverse should stay above the landing point");
  assert.ok(pose(0.86).y > pose(0.55).y, "the final beat should descend");
  const end = pose(1);
  assert.equal(end.x, to.x);
  assert.equal(end.y, to.y);
  assert.equal(end.scale, to.scale);
  assert.equal(end.settle, 0);
});

test("the return-to-home turn keeps a side view, then eases into a three-quarter landing", () => {
  const side = turnForFlight(0.45, true, 0, 0.96, true);
  const landing = turnForFlight(1, true, 0, 0.96, true);
  assert.ok(side > 0.9 && side < 1.0);
  assert.ok(landing > 0.2 && landing < 0.26);
  const mirrored = turnForFlight(0.45, true, 0, -0.96, true);
  assert.ok(Math.abs(side + mirrored) < 1e-9);
});
