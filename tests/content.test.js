import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validate } from "../src/lib/validation.js";
import { resolveTheme, schedule } from "../src/lib/daylight.js";
const read = (name) =>
  fs.existsSync(name) ? JSON.parse(fs.readFileSync(name, "utf8")) : null;
const en = read("src/resumeData.json"),
  hi = read("src/resumeDataHindi.json");
const data = en || hi;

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
    assert.ok(
      fs.statSync((en ? "public/" : "public/hi") + i + ".mp3").size > 10000,
    );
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
  for (const key of ["enquiry", "name", "email", "phone", "extra", "message"]) {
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
  if (!hi) return;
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
    if (prefix ? !hi : !en) continue;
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

test("form errors and optional phone", () => {
  const values = new URLSearchParams({
    name: "  ",
    email: "a@",
    message: "",
    phone: "123",
  });
  assert.deepEqual(Object.keys(validate(values)), [
    "name",
    "email",
    "phone",
    "message",
  ]);
  for (const [k, v] of Object.entries({
    name: "Visitor",
    email: "visitor@example.org",
    message: "Hello",
    phone: "",
  }))
    values.set(k, v);
  assert.deepEqual(validate(values), {});
  values.set("phone", "+91 98765 43210");
  assert.deepEqual(validate(values), {});
});
test("automatic theme boundaries and manual overrides", () => {
  const at = (hour, minute = 0) => new Date(2026, 4, 1, hour, minute);
  for (const [time, theme] of [
    [at(6, 59), "dark"],
    [at(7), "light"],
    [at(18, 59), "light"],
    [at(19), "dark"],
  ])
    assert.equal(resolveTheme(time), theme);
  const choice = { theme: "dark", until: schedule(at(12)).until };
  assert.equal(resolveTheme(at(18), choice), "dark");
  assert.equal(resolveTheme(at(31), choice), "light");
  assert.equal(schedule(at(20)).until, at(31).getTime());
});
test("each available language supplies the UI keys used in React", () => {
  for (const lang of [en, hi].filter(Boolean)) {
    for (const file of fs
      .readdirSync("src", { recursive: true })
      .filter((f) => f.endsWith(".jsx"))) {
      const code = fs.readFileSync("src/" + file, "utf8");
      for (const [, key] of code.matchAll(/\bt\(["']([^"']+)["']\)/g))
        assert.ok(lang.ui[key], file + " missing " + key);
    }
  }
});

test("TradePhal offers the three live calculators in each available language", () => {
  for (const locale of [en, hi].filter(Boolean)) {
    const project = locale.projects.find((item) => item.title === "TradePhal");
    assert.deepEqual(
      project.tools.map(({ path }) => new URL(path, project.url).pathname),
      ["/calculator", "/target-profit", "/maximum-buy-price"],
    );
    assert.ok(project.tools.every(({ label, question }) => label && question));
  }
});
