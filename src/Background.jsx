import Landing from "./components/Landing";
import React, { useState, useRef } from "react";
import {
  ChevronDown,
  BriefcaseBusiness,
  Trophy,
  MapPin,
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
import { RiOpenaiFill } from "react-icons/ri";
import { FaAws } from "react-icons/fa6";
import { useLanguage } from "./Language";
function Company({ company, index }) {
  const [open, set] = useState(index === 0);
  const id = "company-" + index;
  const panel = useRef(null);
  function toggle() {
    const node = panel.current;
    const height = node.getBoundingClientRect().height;
    node.getAnimations?.().forEach((animation) => animation.cancel());
    const target = open ? 0 : node.firstElementChild.offsetHeight;
    set(!open);
    if (document.documentElement.hasAttribute("data-motion-off") ||
        !node.animate || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    // Start from the rendered height, including when a click interrupts a transition.
    node.animate([{ height: height + "px" }, { height: target + "px" }], {
      duration: Math.min(360, 180 + Math.abs(target - height) * 0.45),
      easing: "cubic-bezier(.33,0,.18,1)",
    });
  }
  return (
    <div className="company">
      <button aria-expanded={open} aria-controls={id} onClick={toggle}>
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
        ref={panel}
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
        <Landing>
          <small>{t("experience")}</small>
          <h2>
            {t("experienceHeading")}
            <span>.</span>
          </h2>
        </Landing>
        <p>{t("experienceHelp")}</p>
      </div>
      <div>
        {data.experience.map((company, i) => (
          <Company key={i} company={company} index={i} />
        ))}
      </div>
    </section>
  );
}
// Each palette has a light-surface and a dark-surface foreground.
const tech = {
  React: [SiReact, "#006985", "#61dafb"],
  "Next.js": [SiNextdotjs, "#111111", "#ffffff"],
  TypeScript: [SiTypescript, "#215ca1", "#73b5ff"],
  JavaScript: [SiJavascript, "#705700", "#f7df1e"],
  "Tailwind CSS": [SiTailwindcss, "#006679", "#38d5f4"],
  "Redux Toolkit": [SiRedux, "#7041b5", "#c5a6ff"],
  "AG Grid": [Table2, "#075b99", "#72c3ff"],
  virtualisation: [ListFilter],
  वर्चुअलाइज़ेशन: [ListFilter],
  "lazy loading": [Timer],
  "लेज़ी लोडिंग": [Timer],
  "REST APIs": [Plug],
  Firebase: [SiFirebase, "#b43907", "#ffb52e"],
  "AWS Amplify": [FaAws, "#904600", "#ff9900"],
  Cognito: [ShieldCheck, "#a21949", "#ff8ca9"],
  "Zoho CRM": [SiZoho, "#aa232a", "#ff8c85"],
  Claude: [SiClaude, "#a33c1c", "#f68a62"],
  Codex: [RiOpenaiFill, "#111111", "#f7f7fa"],
  "GitHub Copilot": [SiGithubcopilot, "#272331", "#f4efff"],
  Gemini: [SiGooglegemini, "#3856bf", "#98afff"],
};
function Skill({ label }) {
  const [Icon, light, dark] = tech[label] || [CodeXml];
  return (
    <li style={{ "--skill-light": light, "--skill-dark": dark }}>
      <Icon aria-hidden="true" />
      {label}
    </li>
  );
}
export function About() {
  const { t, data } = useLanguage();
  return (
    <>
      <section className="tint" id="skills">
        <div className="wrap">
          <Landing>
            <h2>
              {t("whatIWorkWith")}
              <span>.</span>
            </h2>
          </Landing>{" "}
          <div className="skillGrid">
            {data.skills.map(([title, list]) => (
              <div key={title} className="skill">
                <h4>{title}</h4>
                <ul className="techlist">
                  {list.split(", ").map((label) => (
                    <Skill key={label} label={label} />
                  ))}
                </ul>
              </div>
            ))}
            <p className="workflow">{t("workflow")}</p>
          </div>
        </div>
      </section>
      <section id="about" className="wrap">
        <div className="aboutContent">
          <Landing>
            <img
              className="photo"
              src="/profilepic.jpg"
              loading="lazy"
              alt={data.name}
            />
            <div>
              <small>{t("newDelhiIndia")}</small>
              <h2>
                {t("aboutMe")}
                <span>.</span>
              </h2>
            </div>
          </Landing>
          <div className="bio">
            {data.about.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
        <div className="offcourt">
          {data.activities.map(([title, body], i) => {
            const Icon = [Trophy, MapPin][i] || MapPin;
            return (
              <div className="story" key={title}>
                <span className="storyIcon">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
