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
    if (!node.animate || matchMedia("(prefers-reduced-motion: reduce)").matches)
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
const tech = [
  [SiReact, SiNextdotjs, SiTypescript, SiJavascript, SiTailwindcss],
  [SiRedux, Table2, ListFilter, Timer],
  [Plug, SiFirebase, FaAws, ShieldCheck, SiZoho],
  [SiClaude, CodeXml, SiGithubcopilot, SiGooglegemini],
];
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
            <p className="workflow">{t("workflow")}</p>
          </div>
        </div>
      </section>
      <section id="about" className="wrap">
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
        <div className="aboutContent">
          <div className="bio">
            {data.about.map((text) => (
              <p key={text}>{text}</p>
            ))}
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
        </div>
      </section>
    </>
  );
}
