import React, { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope/index.css";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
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
import data from "./resumeData.json";
import Contact from "./Contact";
import Guide from "./Guide";

function Header() {
  const [open, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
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
          Yogesh Malik
        </a>
        <nav className={open ? "show" : ""}>
          {["Work", "Experience", "About"].map((n) => (
            <a href={"#" + n.toLowerCase()} key={n}>
              {n}
            </a>
          ))}
          <a href={data.github}>
            GitHub <ArrowUpRight />
          </a>
        </nav>
        <a className="dark" href="#contact">
          Let’s talk <ArrowUpRight />
        </a>
        <button
          aria-label="Toggle menu"
          className="menu"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function Demo() {
  const [price, set] = useState(120);
  return (
    <div className="demo">
      <small>Interactive example</small>
      <label>
        Sell price per share · ₹{price}
        <input
          type="range"
          min="75"
          max="150"
          value={price}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
      <output>
        Gross {price < 100 ? "loss" : "profit"} · ₹{Math.abs(price - 100) * 10}
      </output>
      <p>
        10 shares bought at ₹100 each. This example excludes charges and taxes.
        Open TradePhal for the full calculation.
      </p>
    </div>
  );
}

function Case({ project: p, close }) {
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
          aria-label="Close project"
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
        <small>{p.field}</small>
        <h2 id="case">{p.title}</h2>
        {p.image && <img src={"/" + p.image} alt={p.title + " interface"} />}
        <p>{p.detail}</p>
        {p.title === "TradePhal" && <Demo />}
        <a
          className="primary"
          target="_blank"
          rel="noreferrer"
          href={p.url.startsWith("https") ? p.url : data.github + "/" + p.url}
        >
          {!p.url.startsWith("https")
            ? "View code"
            : p.title === "Novathes"
              ? "Visit Kolsetu"
              : "Open website"}
          <ArrowUpRight />
        </a>
      </article>
    </dialog>
  );
}

function Projects() {
  const [more, expand] = useState(false),
    [selected, set] = useState(null);
  return (
    <section id="work" className="tint">
      <div className="wrap">
        <small>Project portfolio</small>
        <h2>
          Selected work<span>.</span>
        </h2>
        <div className="grid">
          {data.projects.slice(0, more ? 6 : 3).map((p, i) => {
            const Icon = [MessagesSquare, Layers, Monitor][i - 3];
            return (
              <button
                key={p.title}
                className="card"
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
          aria-expanded={more}
          onClick={(e) => {
            const control = e.currentTarget;
            const grid = control.previousElementSibling;
            expand(!more);
            requestAnimationFrame(() => {
              (more ? control : grid.children[3])?.focus();
            });
          }}
        >
          {more ? <Minus /> : <Plus />}
          {more ? "Show less" : "See more projects"}
        </button>
        {selected && <Case project={selected} close={() => set(null)} />}
      </div>
    </section>
  );
}

function App() {
  return (
    <>
      <a href="#work" className="skip">
        Skip to work
      </a>
      <Header />
      <main>
        <section className="wrap hero">
          <div>
            <div className="available">
              <i />
              Open to full-time & freelance work
            </div>
            <h1>
              Yogesh
              <br />
              Singh Malik<span>.</span>
            </h1>
            <h3>
              Frontend Engineer <span>·</span> React & Next.js
            </h3>
            <p>
              I build fast, accessible interfaces for products people use every
              day, from hotel booking tools to investment calculators. I use AI
              to explore ideas, debug and test my work.
            </p>
            <div className="row">
              <a className="primary" href="#work">
                Explore work <ArrowDown />
              </a>
              <a className="outline" href="/Yogesh-Malik-Profile.pdf" download>
                <Download />
                Project profile
              </a>
            </div>
          </div>
          <Guide />
        </section>
        <Projects />
        <section className="wrap columns" id="experience">
          <div>
            <small>Industry experience</small>
            <h2>
              Where I’ve
              <br />
              contributed<span>.</span>
            </h2>
            <p>
              From enterprise reporting to travel and healthcare, here’s what I
              worked on with each team.
            </p>
          </div>
          <div>
            {data.experience.map(([name, area, detail], i) => (
              <details key={name} open={i === 0}>
                <summary>
                  <div>
                    <h3>{name}</h3>
                    {area}
                  </div>
                  <Plus />
                </summary>
                <p>{detail}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="tint" id="about">
          <div className="wrap columns">
            <div>
              <img
                className="photo"
                src="/profilepic.jpg"
                loading="lazy"
                alt="Yogesh Singh Malik"
              />
              <small>New Delhi, India</small>
              <h2>
                About me<span>.</span>
              </h2>
              <p>
                I studied IT at the Army Institute of Technology, Pune, and
                played competitive basketball, netball and korfball. My interest
                in sport also found its way into my work with Kheldhaara.
              </p>
              <p>
                I use AI coding tools to compare approaches and draft tests. I
                review the changes and check the result in the browser.
              </p>
            </div>
            <div>
              {data.skills.map(([title, list]) => (
                <div key={title} className="skill">
                  <h3>{title}</h3>
                  <p>{list}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Contact />
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
