import React, { useRef, useState, useEffect } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/manrope/index.css";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Download,
  Menu,
  X,
} from "lucide-react";
import "./style.css";
import "./theme.css";
import Projects from "./components/Projects";
import ThemePicker from "./components/ThemePicker";
import { useLanguage, Provider } from "./Language";
import Contact from "./Contact";
import { Experience, About } from "./Background";
import { SiGithub } from "react-icons/si";
import { FaMedium } from "react-icons/fa6";
import Guide from "./Guide";

function Top() {
  const { t } = useLanguage();
  const [position, setPosition] = useState("");
  const show = Boolean(position);
  useEffect(() => {
    const form = document.querySelector("#contact .enquiry");
    const update = () => {
      const remaining =
        document.documentElement.scrollHeight - innerHeight - scrollY;
      const overForm =
        innerWidth <= 820 &&
        remaining > 2 &&
        form?.getBoundingClientRect().top < innerHeight - 16;
      setPosition(
        scrollY <= 340 || overForm
          ? ""
          : remaining <= 2
            ? "visible atEnd"
            : "visible",
      );
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <a
      href="#home"
      aria-label={t("backToTop")}
      className={"toTop " + position}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
    >
      <ArrowUp strokeWidth={3.2} />
    </a>
  );
}
function Header({ flying, onFlight }) {
  const { isHindi, t, toggle, bilingual } = useLanguage();
  const [bar, setBar] = useState("");
  const [active, activate] = useState("home");
  useEffect(() => {
    const sections = ["work", "experience", "skills", "about", "contact"].map(
      (id) => document.getElementById(id),
    );
    const update = () => {
      setBar(
        scrollY >= 100 ? "scrolled compact" : scrollY > 0 ? "scrolled" : "",
      );
      let current = "home";
      for (const section of sections)
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.28)
          current = section.id;
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      )
        current = "contact";
      activate(current);
    };
    update();
    document.fonts.ready.then(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const [open, set] = useState(false);
  const menu = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = (e) => {
      if (!e.target.closest("header")) set(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, [open]);
  return (
    <header
      className={bar}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          set(false);
          menu.current.focus();
        }
      }}
    >
      <div
        className="wrap bar"
        onClick={(e) => {
          if (e.target.closest("a,.mode")) set(false);
        }}
      >
        <a className="brand" href="#home">
          <img width="36" height="36" alt="" src="/mark.svg" />
          {t("firstName")}
        </a>
        <nav id="navigation" className={open ? "show" : ""}>
          {["Home", "Work", "Experience", "Skills", "About"].map((n) => (
            <a
              href={"#" + n.toLowerCase()}
              key={n}
              aria-current={active === n.toLowerCase() ? "location" : undefined}
            >
              {t(n)}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button
            className="flightSwitch"
            aria-pressed={flying}
            aria-label={t("flightMode")}
            title={t(flying ? "pinGuide" : "freeGuide")}
            onClick={() => {
              onFlight();
              set(false);
            }}
          >
            <img alt="" src={flying ? "/flying.webp" : "/standing.webp"} />
          </button>
          <ThemePicker />
          {bilingual && (
            <button
              className="language"
              onClick={() => {
                toggle();
                set(false);
              }}
              lang={isHindi ? "en" : "hi"}
              aria-label={t("switchLabel")}
            >
              {t("switchText")}
            </button>
          )}
          <a
            className="dark"
            aria-current={active === "contact" ? "location" : undefined}
            href="#contact"
          >
            {t("contactAction")} <ArrowUpRight />
          </a>
        </div>
        <button
          ref={menu}
          aria-controls="navigation"
          aria-label={t("toggleMenu")}
          className="menu"
          aria-expanded={open}
          onClick={() => {
            set(!open);
            if (!open)
              requestAnimationFrame(() =>
                document.querySelector("nav a")?.focus({ preventScroll: true }),
              );
          }}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function App() {
  const [flying, setFlying] = useState(true);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-motion-off", !flying);
    if (!flying) {
      document.querySelectorAll(".company").forEach((company) => {
        company.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      });
    }
    return () => root.removeAttribute("data-motion-off");
  }, [flying]);
  function toggleFlight() {
    setFlying((active) => !active);
  }

  const { isHindi, t, data } = useLanguage();
  return (
    <>
      <a href="#work" className="skip">
        {t("skipToWork")}
      </a>
      <Header flying={flying} onFlight={toggleFlight} />
      <main>
        <Guide flying={flying}>
          <div>
            <div className="available">
              <i />
              {t("availability")}
            </div>
            <h1>
              {t("greeting")}
              <span>.</span>
            </h1>
            <h3>
              {t("frontendEngineer")} <span>·</span> React & Next.js
            </h3>
            <p>{t("summary")}</p>
            <div className="socials">
              {" "}
              <a target="_blank" rel="noopener noreferrer" href={data.blog}>
                <FaMedium /> {t("blog")}
              </a>
              <a target="_blank" rel="noopener noreferrer" href={data.github}>
                <SiGithub /> GitHub
              </a>
            </div>
            <div className="row">
              <a className="primary" href="#work">
                {t("exploreWork")} <ArrowDown />
              </a>
              <a
                className="outline"
                href={
                  isHindi ? "/Yogesh-Malik-HI.pdf" : "/Yogesh-Malik-Profile.pdf"
                }
                download
              >
                <Download />
                {t("projectProfile")}
              </a>
            </div>
          </div>
        </Guide>
        <Projects />
        <Experience />
        <About />{" "}
      </main>
      <Contact />
      <Top />
    </>
  );
}
export const portfolio = (
  <Provider>
    <App />
  </Provider>
);
if (!import.meta.env.SSR) {
  const root = document.getElementById("root");
  if (root.hasChildNodes()) hydrateRoot(root, portfolio);
  else createRoot(root).render(portfolio);
}
