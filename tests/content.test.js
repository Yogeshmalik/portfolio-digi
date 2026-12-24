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
test("company logos and project descriptions", () => {
  assert.equal(data.experience.length, 5);
  for (const company of data.experience) {
    if (company.logo) assert.ok(fs.existsSync("public/" + company.logo));
    assert.ok(company.projects.length);
    for (const [title, description] of company.projects)
      assert.ok(title && description.length > 35);
  }
});
test("links and top anchor", () => {
  assert.equal(data.blog, "https://medium.com/@ballerbytes");
  assert.ok(data.instagram.includes("instagram.com"));
  assert.match(fs.readFileSync("index.html", "utf8"), /id="home"/);
});
test("deployment and contact form use the same fields", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const contact = fs.readFileSync("src/Contact.jsx", "utf8");
  for (const key of ["enquiry", "name", "email", "extra", "message"]) {
    assert.ok(html.includes('name="' + key + '"'));
    assert.ok(contact.includes('name="' + key + '"'));
  }
  assert.match(html, /data-netlify="true"/);
  assert.doesNotMatch(contact, /VITE_NETLIFY_FORMS|mailto:/);
});
test("expanded project order", () => {
  assert.deepEqual(
    data.projects.slice(3).map((p) => p.title),
    ["Veerpath", "SSYStem PG", "Elba Light", "Redux Toolkit", "Kilam GPT"],
  );
});

test("Hindi content covers each card, employer, case, skill and activity", () => {
  const hi = JSON.parse(fs.readFileSync("src/hindi.json", "utf8"));
  for (const section of [
    "projects",
    "experience",
    "about",
    "skills",
    "activities",
    "answers",
  ])
    assert.equal(hi[section].length, data[section].length);
  hi.projects.forEach((p) => assert.match(p.detail, /[अ-ह]/));
  hi.experience.forEach((c, i) =>
    assert.equal(c.projects.length, data.experience[i].projects.length),
  );
  assert.ok(fs.existsSync("public/Yogesh-Malik-HI.pdf"));
});
test("each language has voice audio and matching animation data", () => {
  for (const [prefix, file] of [
    ["", "envelope"],
    ["hi", "hiLevels"],
  ]) {
    const tracks = JSON.parse(fs.readFileSync("src/" + file + ".json", "utf8"));
    assert.equal(tracks.length, 3);
    tracks.forEach((track, i) => {
      assert.match(track, /^[0-9]+$/);
      const bytes = fs.statSync("public/" + prefix + i + ".mp3").size;
      // These local narrations use 96 kbit/s MP3, 20 animation samples per second.
      assert.ok(Math.abs(bytes / 12000 - track.length / 20) < 0.35);
    });
  }
});
