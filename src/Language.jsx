import React, { createContext, useContext, useState, useEffect } from "react";
import "@fontsource-variable/noto-sans-devanagari/index.css";
const files = import.meta.glob(
  ["./resumeData.json", "./resumeDataHindi.json"],
  { eager: true, import: "default" },
);
const en = files["./resumeData.json"],
  hi = files["./resumeDataHindi.json"];
export const profile = en || hi;
export const language = en ? "en" : "hi";
const bilingual = Boolean(en && hi);
const Language = createContext(null);
export const useLanguage = () => useContext(Language);
export function Provider({ children }) {
  const [isHindi, set] = useState(!en);
  useEffect(() => {
    if (bilingual)
      try {
        set(localStorage.getItem("ysm.lang") === "hi");
      } catch {}
  }, []);
  const data = isHindi ? hi : en;
  useEffect(() => {
    const lang = isHindi ? "hi" : "en";
    document.documentElement.lang = lang;
    document.title = data.ui.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", data.ui.description);
  }, [isHindi, data]);
  return (
    <Language.Provider
      value={{
        data,
        isHindi,
        bilingual,
        t: (key) => data.ui[key] ?? key,
        toggle: () => {
          if (!bilingual) return;
          try {
            localStorage.setItem("ysm.lang", isHindi ? "en" : "hi");
          } catch {}
          set(!isHindi);
        },
      }}
    >
      {children}
    </Language.Provider>
  );
}
