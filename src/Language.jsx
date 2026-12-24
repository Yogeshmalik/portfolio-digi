import React, { createContext, useContext, useEffect, useState } from "react";
import "@fontsource-variable/noto-sans-devanagari/index.css";
import en from "./resumeData.json";
import hindi from "./hindi.json";

const hi = {
  ...en,
  ...hindi,
  projects: en.projects.map((p, i) => ({ ...p, ...hindi.projects[i] })),
  experience: en.experience.map((c, i) => ({ ...c, ...hindi.experience[i] })),
};
const Language = createContext(null);
export const useLanguage = () => useContext(Language);
export function Provider({ children }) {
  const [isHindi, set] = useState(() => {
    try {
      return localStorage.getItem("ysm.lang") === "hi";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    const lang = isHindi ? "hi" : "en";
    document.documentElement.lang = lang;
    document.title = isHindi
      ? "योगेश सिंह मलिक | फ्रंटएंड इंजीनियर · React और Next.js"
      : "Yogesh Singh Malik | Frontend Engineer · React & Next.js";
    try {
      localStorage.setItem("ysm.lang", lang);
    } catch {}
  }, [isHindi]);
  return (
    <Language.Provider
      value={{
        isHindi,
        data: isHindi ? hi : en,
        t: (english, hindi) => (isHindi ? hindi : english),
        toggle: () => set(!isHindi),
      }}
    >
      {children}
    </Language.Provider>
  );
}
