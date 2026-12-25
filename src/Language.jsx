import React, { createContext, useContext, useState, useEffect } from "react";
import "@fontsource-variable/noto-sans-devanagari/index.css";
const files = import.meta.glob(
  ["./resumeData.json", "./resumeDataHindi.json"],
  { eager: true, import: "default" },
);
const en = files["./resumeData.json"],
  hi = files["./resumeDataHindi.json"];
const bilingual = Boolean(en && hi);
const Language = createContext(null);
export const useLanguage = () => useContext(Language);
export function Provider({ children }) {
  const [isHindi, set] = useState(() => {
    if (!bilingual) return Boolean(hi);
    try {
      return localStorage.getItem("ysm.lang") === "hi";
    } catch {
      return false;
    }
  });
  const data = isHindi ? hi : en;
  useEffect(() => {
    const lang = isHindi ? "hi" : "en";
    document.documentElement.lang = lang;
    document.title = data.ui.title;
    try {
      localStorage.setItem("ysm.lang", lang);
    } catch {}
  }, [isHindi, data]);
  return (
    <Language.Provider
      value={{
        data,
        isHindi,
        bilingual,
        t: (key) => data.ui[key] ?? key,
        toggle: () => bilingual && set((v) => !v),
      }}
    >
      {children}
    </Language.Provider>
  );
}
