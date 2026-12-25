import React, { useRef, useEffect, useState } from "react";
import {
  ArrowUpRight,
  X,
  Plus,
  Minus,
  MessagesSquare,
  Layers,
  Monitor,
} from "lucide-react";
import { useLanguage } from "../Language";
function CalculatorLinks({ project }) {
  const { t } = useLanguage();
  return (
    <div role="group" className="calculators" aria-label={t("liveTools")}>
      {project.tools.map(({ path, label, question }, index) => (
        <a
          key={path}
          href={new URL(path, project.url).href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <strong>{label}</strong>
            <div>{question}</div>
          </div>
          <ArrowUpRight aria-hidden="true" />
        </a>
      ))}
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
          aria-label={t("closeProject")}
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
        <small>{p.field}</small>
        <h2 id="case">{p.title}</h2>
        {p.image && <img src={"/" + p.image} alt={p.title + t("interface")} />}
        <p>{p.detail}</p>
        {p.tools?.length ? (
          <CalculatorLinks project={p} />
        ) : (
          <a
            className="primary"
            target="_blank"
            rel="noreferrer"
            href={p.url.startsWith("https") ? p.url : data.github + "/" + p.url}
          >
            {!p.url.startsWith("https")
              ? t("viewCode")
              : p.title === "Novathes"
                ? t("visitKolsetu")
                : t("openWebsite")}
            <ArrowUpRight />
          </a>
        )}
      </article>
    </dialog>
  );
}

export default function Projects() {
  const { t, data } = useLanguage();
  const [more, expand] = useState(false),
    [selected, set] = useState(null);
  return (
    <section id="work" className="tint">
      <div className="wrap">
        <h2>
          {t("projectsHeading")}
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
                  ) : p.title === "TradePhal" ? (
                    <div className="trade">
                      <b>{p.title}</b>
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
          {more ? t("showLess") : t("seeMoreProjects")}
        </button>
        {selected && <Case project={selected} close={() => set(null)} />}
      </div>
    </section>
  );
}
