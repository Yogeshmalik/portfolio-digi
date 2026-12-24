import React, { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope/index.css";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Download,
  Menu,
  X,
  Plus,
  Minus,
  MessagesSquare,
  Layers,
  Monitor,
} from "lucide-react";
import "./style.css";
import { useLanguage, Provider } from "./Language";
import Contact from "./Contact";
import { Experience, About } from "./Background";
import { SiGithub, SiMedium } from "react-icons/si";
import Guide from "./Guide";

function Top() {
  const { t } = useLanguage();
  const [show, set] = useState(false);
  useEffect(() => {
    const update = () => set(scrollY > 340);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <a
      href="#home"
      aria-label={t("Back to top", "ऊपर जाएँ")}
      className={"toTop " + (show ? "visible" : "")}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
    >
      <ArrowUp />
    </a>
  );
}
function Header() {
  const { isHindi, t, toggle } = useLanguage();
  const [active, activate] = useState("home");
  useEffect(() => {
    const sections = ["work", "experience", "about", "contact"].map((id) =>
      document.getElementById(id),
    );
    const update = () => {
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
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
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
          if (e.target.closest("a")) set(false);
        }}
      >
        <a className="brand" href="#home">
          <img width="36" height="36" alt="" src="/mark.svg" />
          {t("Yogesh", "योगेश")}
        </a>
        <nav id="navigation" className={open ? "show" : ""}>
          {["Home", "Work", "Experience", "About"].map((n) => (
            <a
              href={"#" + n.toLowerCase()}
              key={n}
              aria-current={active === n.toLowerCase() ? "location" : undefined}
            >
              {isHindi
                ? {
                    Home: "होम",
                    Work: "प्रोजेक्ट",
                    Experience: "अनुभव",
                    About: "परिचय",
                  }[n]
                : n}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button
            className="language"
            onClick={() => {
              toggle();
              set(false);
            }}
            lang={isHindi ? "en" : "hi"}
            aria-label={isHindi ? "Switch to English" : "हिंदी में देखें"}
          >
            {isHindi ? "English" : "हिंदी"}
          </button>
          <a
            className="dark"
            aria-current={active === "contact" ? "location" : undefined}
            href="#contact"
          >
            {t("Let’s talk", "बात करें")} <ArrowUpRight />
          </a>
        </div>
        <button
          ref={menu}
          aria-controls="navigation"
          aria-label={t("Toggle menu", "मेन्यू खोलें या बंद करें")}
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

function Demo() {
  const { t } = useLanguage();
  const [price, set] = useState(120);
  return (
    <div className="demo">
      <small>{t("Try a sale", "बेचने का भाव बदलकर देखें")}</small>
      <label>
        {t("Sell price per share", "एक शेयर का बिक्री भाव")} · ₹{price}
        <input
          type="range"
          min="75"
          max="150"
          value={price}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
      <output>
        {price === 100
          ? t("Break-even", "न मुनाफ़ा, न नुकसान")
          : price < 100
            ? t("Gross loss", "कुल नुकसान")
            : t("Gross profit", "कुल मुनाफ़ा")}{" "}
        · ₹{Math.abs(price - 100) * 10}
      </output>
      <p>
        {t(
          "10 shares bought at ₹100 each. This example excludes charges and taxes. Open TradePhal for the full calculation.",
          "मान लीजिए आपने ₹100 के भाव पर 10 शेयर खरीदे। इसमें शुल्क और टैक्स शामिल नहीं हैं। पूरा हिसाब TradePhal पर देखें।",
        )}
      </p>
    </div>
  );
}

function Case({ project: p, close }) {
  const { t, data } = useLanguage();
  const ref = useRef();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="case"
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <article>
        <button
          className="dismiss"
          aria-label={t("Close project", "प्रोजेक्ट बंद करें")}
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
        <small>{p.field}</small>
        <h2 id="case">{p.title}</h2>
        {p.image && (
          <img
            src={"/" + p.image}
            alt={p.title + t(" interface", " की स्क्रीन")}
          />
        )}
        <p>{p.detail}</p>
        {p.title === "TradePhal" && <Demo />}
        <a
          className="primary"
          target="_blank"
          rel="noreferrer"
          href={p.url.startsWith("https") ? p.url : data.github + "/" + p.url}
        >
          {!p.url.startsWith("https")
            ? t("View code", "कोड देखें")
            : p.title === "Novathes"
              ? t("Visit Kolsetu", "Kolsetu पर जाएँ")
              : t("Open website", "वेबसाइट देखें")}
          <ArrowUpRight />
        </a>
      </article>
    </dialog>
  );
}

function Projects() {
  const { t, data } = useLanguage();
  const [more, expand] = useState(false),
    [selected, set] = useState(null);
  return (
    <section id="work" className="tint">
      <div className="wrap">
        <h2>
          {t("What I’ve built", "मेरे प्रोजेक्ट")}
          <span>.</span>
        </h2>
        <div className="grid" id="project-grid">
          {data.projects.map((p, i) => {
            const Icon = [Monitor, Layers, MessagesSquare][i - 5] || Monitor;
            return (
              <button
                key={p.title}
                className="card"
                hidden={i >= 3 && !more}
                onClick={() => set(p)}
                aria-haspopup="dialog"
              >
                <div className={"visual v" + i}>
                  {p.image ? (
                    <img src={"/" + p.image} loading="lazy" alt="" />
                  ) : i === 2 ? (
                    <div className="trade">
                      <b>TradePhal</b>
                      <svg viewBox="0 0 300 85" aria-hidden="true">
                        <path
                          d="M0 77L26 60L50 65L80 41L104 56L134 35L146 45L183 14L205 32L234 22L252 31L300 3V85H0"
                          fill="#14504b"
                        />
                        <path
                          d="M0 77L26 60L50 65L80 41L104 56L134 35L146 45L183 14L205 32L234 22L252 31L300 3"
                          fill="none"
                          stroke="#56e4b6"
                          strokeWidth="3"
                        />
                      </svg>
                    </div>
                  ) : (
                    <Icon />
                  )}
                </div>
                <div className="info">
                  <small>{p.field}</small>
                  <h3>
                    {p.title}
                    <ArrowUpRight />
                  </h3>
                  <p>{p.summary}</p>
                  <div>{p.stack}</div>
                </div>
              </button>
            );
          })}
        </div>
        <button
          className="outline more"
          aria-controls="project-grid"
          aria-expanded={more}
          onClick={(e) => {
            const control = e.currentTarget;
            const grid = control.previousElementSibling;
            expand(!more);
            requestAnimationFrame(() => {
              const target = more ? control : grid.children[3];
              target.focus({ preventScroll: true });
              target.scrollIntoView({ block: more ? "center" : "nearest" });
            });
          }}
        >
          {more ? <Minus /> : <Plus />}
          {more
            ? t("Show less", "कम दिखाएँ")
            : t("See more projects", "और प्रोजेक्ट देखें")}
        </button>
        {selected && <Case project={selected} close={() => set(null)} />}
      </div>
    </section>
  );
}

function App() {
  const { isHindi, t, data } = useLanguage();
  return (
    <>
      <a href="#work" className="skip">
        {t("Skip to work", "सीधे प्रोजेक्ट पर जाएँ")}
      </a>
      <Header />
      <main>
        <section className="wrap hero">
          <div>
            <div className="available">
              <i />
              {t(
                "Open to full-time & freelance work",
                "फुल-टाइम और फ़्रीलांस काम के लिए उपलब्ध",
              )}
            </div>
            <h1>
              {t("Yogesh", "योगेश")}
              <span>.</span>
            </h1>
            <h3>
              {t("Frontend Engineer", "फ्रंटएंड इंजीनियर")} <span>·</span> React &
              Next.js
            </h3>
            <p>
              {t(
                "I build dashboards, booking tools and websites. I’ve helped make hotel searches smoother at Tripjack and turned complex reports into usable tables at IndianOil.",
                "मैं डैशबोर्ड, बुकिंग टूल और वेबसाइट बनाता हूँ। Tripjack में होटल खोजना आसान बनाया और IndianOil की जटिल रिपोर्ट ऐसे टेबल में बदलीं जिनमें ज़रूरी जानकारी जल्दी मिल जाए।",
              )}
            </p>
            <div className="socials">
              {" "}
              <a href={data.blog}>
                <SiMedium /> {t("Blog", "ब्लॉग")}
              </a>
              <a href={data.github}>
                <SiGithub /> GitHub
              </a>
            </div>
            <div className="row">
              <a className="primary" href="#work">
                {t("Explore work", "मेरा काम देखें")} <ArrowDown />
              </a>
              <a
                className="outline"
                href={
                  isHindi ? "/Yogesh-Malik-HI.pdf" : "/Yogesh-Malik-Profile.pdf"
                }
                download
              >
                <Download />
                {t("Project profile", "प्रोजेक्ट प्रोफ़ाइल")}
              </a>
            </div>
          </div>
          <Guide />
        </section>
        <Projects />
        <Experience />
        <About />{" "}
      </main>
      <Contact />
      <Top />
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <Provider>
    <App />
  </Provider>,
);
