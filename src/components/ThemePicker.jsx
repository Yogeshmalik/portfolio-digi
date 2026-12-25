import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { useLanguage } from "../Language";
import { resolveTheme, schedule } from "../lib/daylight";

const key = "ysm.appearance";
function readChoice() {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
let choice = readChoice();
const root = globalThis.document?.documentElement;
if (root) root.dataset.theme = resolveTheme(new Date(), choice);

export default function ThemePicker() {
  const { t } = useLanguage();
  const [theme, setTheme] = useState("light");
  function apply(value) {
    // Switch contrasting foregrounds and fills in the same paint.
    if (root.dataset.theme !== value) {
      root.classList.add("switching-theme");
      root.dataset.theme = value;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => root.classList.remove("switching-theme")),
      );
    }
    setTheme(value);
  }
  useEffect(() => {
    let timer;
    function refresh() {
      clearTimeout(timer);
      const now = new Date();
      apply(resolveTheme(now, choice));
      timer = setTimeout(refresh, schedule(now).until - now.getTime());
    }
    function sync(event) {
      if (event.key === key || !event.key) {
        choice = readChoice();
        refresh();
      }
    }
    refresh();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const next = theme === "dark" ? "light" : "dark";
  const label = t(next === "light" ? "useLight" : "useDark");
  function toggle() {
    choice = { theme: next, until: schedule(new Date()).until };
    try {
      localStorage.setItem(key, JSON.stringify(choice));
    } catch {}
    apply(next);
  }
  return (
    <button
      type="button"
      className="mode"
      title={label}
      aria-label={label}
      onClick={toggle}
    >
      {next === "light" ? <Sun /> : <Moon />}
    </button>
  );
}
