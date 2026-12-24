import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import data from "../src/resumeData.json" with { type: "json" };
test("featured work and current destination", () => {
  assert.deepEqual(
    data.projects.slice(0, 3).map((p) => p.title),
    ["Kheldhaara", "Novathes", "TradePhal"],
  );
  assert.equal(new URL(data.projects[1].url).hostname, "kolsetu.com");
});
test("project files and repository links", () => {
  for (const p of data.projects) {
    if (p.image) assert.ok(fs.existsSync("public/" + p.image));
    assert.match(p.url, /^(https:\/\/[^ ]+|[a-z-]+)$/);
    assert.ok(p.detail && p.summary);
  }
});
test("three playable assets with text alternatives", () => {
  assert.equal(data.answers.length, 3);
  data.answers.forEach((answer, i) => {
    assert.ok(answer.length > 30);
    assert.ok(fs.statSync("public/" + i + ".mp3").size > 10000);
  });
});
test("public profile and contact information", () => {
  assert.equal(data.email, "ysmworking@gmail.com");
  assert.doesNotMatch(JSON.stringify(data), /linkedin|20\d\d|\+91/i);
  assert.equal(
    fs.readFileSync("public/Yogesh-Malik-Profile.pdf").toString("ascii", 0, 4),
    "%PDF",
  );
});
