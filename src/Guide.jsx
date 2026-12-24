import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, AudioLines, RotateCcw } from "lucide-react";
import hiLevels from "./hiLevels.json";
import levels from "./envelope.json";
import { useLanguage } from "./Language";

import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiFirebase,
} from "react-icons/si";
import Portrait from "./Portrait";
export default function Guide() {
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
  const previous = useRef(isHindi);
  useEffect(() => {
    if (previous.current === isHindi) return;
    previous.current = isHindi;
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
    <aside
      ref={guide}
      className={playing ? "guide talking" : "guide"}
      aria-label={t("Audio introduction", "परिचय सुनें")}
    >
      <div className="stage">
        <div className="orbit" aria-hidden="true">
          {[
            SiReact,
            SiNextdotjs,
            SiTypescript,
            SiJavascript,
            SiTailwindcss,
            SiFirebase,
          ].map((Icon, i) => (
            <span key={i}>
              <Icon />
            </span>
          ))}
        </div>
        <button
          className="art"
          aria-label={
            ready
              ? t(
                  "Play introduction or drag to rotate. Use arrow keys to rotate and Home to reset.",
                  "परिचय सुनें या घुमाने के लिए खींचें। तीर वाली कुंजियों से घुमाएँ और Home से वापस लाएँ।",
                )
              : t("Play introduction", "परिचय सुनें")
          }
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
          <RotateCcw />{" "}
          {t("Drag to rotate · Reset view", "खींचकर घुमाएँ · वापस लाएँ")}
        </button>
      )}
      <div className="choices">
        {[
          t("Meet me · 26s", "परिचय"),
          t("My skills", "मेरी स्किल्स"),
          t("How I help", "मेरी सेवाएँ"),
        ].map((label, i) => (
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
        ))}
      </div>
      <audio
        ref={audio}
        onPlaying={() => play(true)}
        onPause={() => play(false)}
        onEnded={() => play(false)}
      />
      {selected >= 0 && (
        <div className="transcript" aria-live="polite">
          <small>
            {failed
              ? t("Audio unavailable", "आवाज़ उपलब्ध नहीं है")
              : t("Voiceover", "आवाज़ के साथ पढ़ें")}
          </small>{" "}
          {data.answers[selected]}{" "}
          <button
            onClick={() => {
              audio.current.pause();
              set(-1);
            }}
          >
            {t("Close", "बंद करें")}
          </button>
        </div>
      )}
    </aside>
  );
}
