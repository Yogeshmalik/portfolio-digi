import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, AudioLines, RotateCcw } from "lucide-react";
import hiLevels from "./hiLevels.json";
import levels from "./envelope.json";
import { useLanguage } from "./Language";

import Orbit from "./components/Orbit";
import Portrait from "./Portrait";
export default function Guide({ children }) {
  const { t, data, isHindi } = useLanguage();
  const canvas = useRef(null),
    scene = useRef(null);
  const [ready, show] = useState(false);
  useEffect(() => {
    let active = true;
    function fallback() {
      scene.current?.dispose();
      scene.current = null;
      show(false);
    }
    import("./scene")
      .then(({ mount }) => {
        if (!active) return;
        scene.current = mount(canvas.current, guide.current, fallback, () => {
          if (active) show(true);
        });
      })
      .catch(() => {
        if (active) fallback();
      });
    return () => {
      active = false;
      scene.current?.dispose();
    };
  }, []);
  const audio = useRef(null);
  const [selected, set] = useState(-1),
    [playing, play] = useState(false),
    [failed, fail] = useState(false);
  const guide = useRef(null);
  // Each digit represents 50 ms of audio amplitude. Read the playback clock so pause and replay stay in sync.
  useEffect(() => {
    if (
      !playing ||
      selected < 0 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const node = guide.current;
    const timer = setInterval(() => {
      const level = Number(
        (isHindi ? hiLevels : levels)[selected]?.[
          Math.floor(audio.current.currentTime * 20)
        ] || 0,
      );
      node.style.setProperty("--jaw", String(0.2 + level * 0.11));
    }, 40);
    return () => {
      clearInterval(timer);
      node.style.removeProperty("--jaw");
    };
  }, [selected, playing, isHindi]);
  const [lastClip, remember] = useState(-1);
  const dismiss = useRef();
  const cancelDismiss = () => clearTimeout(dismiss.current);
  useEffect(() => () => clearTimeout(dismiss.current), []);
  function finish() {
    play(false);
    cancelDismiss();
    dismiss.current = setTimeout(() => set(-1), 1000);
  }
  const previous = useRef(isHindi);
  useEffect(() => {
    if (previous.current === isHindi) return;
    previous.current = isHindi;
    if (audio.current.ended) {
      cancelDismiss();
      set(-1);
      return;
    }
    const a = audio.current;
    const resume = !a.paused;
    a.pause();
    if (selected >= 0) {
      a.src = (isHindi ? "/hi" : "/") + selected + ".mp3";
      fail(false);
      if (resume)
        a.play().catch((e) => {
          if (e.name !== "AbortError") fail(true);
        });
    }
  }, [isHindi, selected]);
  function choose(i) {
    cancelDismiss();
    remember(i);
    const a = audio.current;
    if (selected === i && !a.paused) {
      a.pause();
      return;
    }
    if (selected !== i) {
      a.src = (isHindi ? "/hi" : "/") + i + ".mp3";
      set(i);
    }
    fail(false);
    a.play().catch((e) => {
      if (e.name !== "AbortError") fail(true);
    });
  }
  return (
    <>
      <div className="heroScene">
        <div className="sweeps" aria-hidden="true">
          <i />
          <i />
        </div>
        <section className="wrap hero">
          {children}
          <aside
            ref={guide}
            className={playing ? "guide talking" : "guide"}
            aria-label={t("audioIntroduction")}
          >
            <div className="stage">
              <Orbit />
              <button
                className="art"
                aria-label={ready ? t("rotationHelp") : t("playIntroduction")}
                onClick={() => choose(0)}
                onKeyDown={(e) => scene.current?.key(e)}
              >
                <canvas
                  className={ready ? "avatar ready" : "avatar"}
                  ref={canvas}
                  aria-hidden="true"
                />
                {!ready && <Portrait />}
              </button>
            </div>
            {ready && (
              <button className="reset" onClick={() => scene.current?.reset()}>
                <RotateCcw /> {t("dragSidewaysResetView")}
              </button>
            )}
            <div className="choices">
              {[t("introLabel"), t("mySkills"), t("howIHelp")].map(
                (label, i) => (
                  <button
                    key={label}
                    aria-pressed={playing && selected === i}
                    onClick={() => choose(i)}
                  >
                    {playing && selected === i ? (
                      <Pause />
                    ) : i === 0 ? (
                      <Play />
                    ) : (
                      <AudioLines />
                    )}
                    {label}
                  </button>
                ),
              )}
            </div>
            <audio
              ref={audio}
              onPlaying={() => play(true)}
              onPause={() => play(false)}
              onEnded={finish}
            />
          </aside>
        </section>
      </div>
      <div
        className="speechPanel"
        data-open={selected >= 0}
        inert={selected < 0}
      >
        <div>
          {lastClip >= 0 && (
            <div className="transcript" aria-live="polite">
              <small>{failed ? t("audioUnavailable") : t("voiceover")}</small>{" "}
              {data.answers[lastClip]}{" "}
              <button
                onClick={() => {
                  cancelDismiss();
                  audio.current.pause();
                  set(-1);
                }}
              >
                {t("close")}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
