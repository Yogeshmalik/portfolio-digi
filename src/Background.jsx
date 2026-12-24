import React, { useState } from "react";
import {
  ChevronDown,
  BriefcaseBusiness,
  Trophy,
  Camera,
  CodeXml,
  Table2,
  ListFilter,
  Timer,
  Plug,
  ShieldCheck,
} from "lucide-react";
import {
  SiReact,
  SiZoho,
  SiNextdotjs,
  SiTypescript,
  SiRedux,
  SiFirebase,
  SiTailwindcss,
  SiGithubcopilot,
  SiClaude,
  SiGooglegemini,
  SiJavascript,
} from "react-icons/si";
import { FaAws } from "react-icons/fa6";
import { useLanguage } from "./Language";
function Company({ company, index }) {
  const [open, set] = useState(index === 0);
  const id = "company-" + index;
  return (
    <div className="company">
      <button
        aria-expanded={open}
        aria-controls={id}
        onClick={() => set(!open)}
      >
        <span className="companyLogo">
          {company.logo ? (
            <img alt="" src={"/" + company.logo} />
          ) : (
            <BriefcaseBusiness />
          )}
        </span>
        <span className="role">
          <b>{company.name}</b>
          {company.field}
        </span>
        <span className="toggle">
          <ChevronDown />
        </span>
      </button>
      <div
        className={"reveal " + (open ? "expanded" : "")}
        id={id}
        inert={!open}
      >
        <div>
          {company.projects.map(([title, desc]) => (
            <div key={title} className="contribution">
              <h4>{title}</h4>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export function Experience() {
  const { t, data } = useLanguage();
  return (
    <section className="wrap columns" id="experience">
      <div>
        <small>{t("Experience", "अनुभव")}</small>
        <h2>
          {t("Teams I’ve worked with", "जिनके साथ मैंने काम किया")}
          <span>.</span>
        </h2>
        <p>
          {t(
            "Open a team to see the projects I worked on and the parts I built.",
            "किसी कंपनी पर टैप करके उसके प्रोजेक्ट और उनमें मेरी भूमिका देखें।",
          )}
        </p>
      </div>
      <div>
        {data.experience.map((company, i) => (
          <Company key={i} company={company} index={i} />
        ))}
      </div>
    </section>
  );
}
const tech = [
  [SiReact, SiNextdotjs, SiTypescript, SiJavascript, SiTailwindcss],
  [SiRedux, Table2, ListFilter, Timer],
  [Plug, SiFirebase, FaAws, ShieldCheck, SiZoho],
  [SiClaude, CodeXml, SiGithubcopilot, SiGooglegemini],
];
export function About() {
  const { t, data } = useLanguage();
  return (
    <section className="tint" id="about">
      <div className="wrap columns">
        <div>
          <img
            className="photo"
            src="/profilepic.jpg"
            loading="lazy"
            alt={data.name}
          />
          <small>{t("New Delhi, India", "नई दिल्ली, भारत")}</small>
          <h2>
            {t("About me", "मेरे बारे में")}
            <span>.</span>
          </h2>
          {data.about.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <div>
          <h3>{t("What I work with", "मेरे टूल और स्किल्स")}</h3>
          {data.skills.map(([title, list], i) => (
            <div key={title} className="skill">
              <h4>{title}</h4>
              <ul className="techlist">
                {list.split(", ").map((label, j) => {
                  const Icon = tech[i]?.[j] || CodeXml;
                  return (
                    <li key={label}>
                      <Icon aria-hidden="true" />
                      {label}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="workflow">
            {t(
              "I use these coding tools to compare fixes, draft tests and spot edge cases. I review the changes and try the flow in the browser.",
              "इन टूल्स से मैं अलग-अलग हल की तुलना करता हूँ, टेस्ट लिखता हूँ और उन स्थितियों की जाँच करता हूँ जो आसानी से छूट सकती हैं। हर बदलाव खुद पढ़कर ब्राउज़र में आज़माता हूँ।",
            )}
          </p>
        </div>
      </div>
      <div className="wrap offcourt">
        {data.activities.map(([title, body], i) => {
          const Icon = [Trophy, Camera][i];
          return (
            <div key={title}>
              <h3>
                <Icon /> {title}
              </h3>
              <p>{body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
