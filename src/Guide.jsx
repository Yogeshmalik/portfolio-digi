import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, AudioLines } from "lucide-react";
import levels from "./envelope.json";
import data from "./resumeData.json";

function Portrait() {
  return (
    <svg viewBox="0 0 420 350" aria-hidden="true" className="portrait">
      <defs>
        <linearGradient id="skin" x2=".95" y2=".3">
          <stop stopColor="#ad5939" />
          <stop offset=".55" stopColor="#eb9f67" />
          <stop offset="1" stopColor="#ffc088" />
        </linearGradient>
        <linearGradient id="shirt" x2="1" y2=".6">
          <stop stopColor="#334958" />
          <stop offset="1" stopColor="#101922" />
        </linearGradient>
        <clipPath id="round">
          <circle cx="210" cy="186" r="151" />
        </clipPath>
      </defs>
      <circle cx="210" cy="186" r="151" fill="#98e5cf" />
      <g fill="none" stroke="#258575" opacity=".45">
        <circle cx="210" cy="186" r="163" strokeDasharray="2 7" />
        <ellipse
          cx="210"
          cy="187"
          rx="206"
          ry="69"
          transform="rotate(-24 210 187)"
        />
      </g>
      <g clipPath="url(#round)">
        <path
          d="M51 363Q60 267 125 254L181 229H245L307 259Q356 277 367 363"
          fill="url(#shirt)"
        />
        <path
          d="M166 180L163 237Q161 266 224 279Q262 253 248 229L245 182Z"
          fill="url(#skin)"
        />
        <path d="M165 192L242 223Q202 238 218 268L162 236Z" fill="#853e2b" />
        <path
          d="M163 220Q86 224 113 271L191 311L225 278Q163 248 163 220M248 225Q312 225 316 268L250 310L222 278Q253 252 248 225"
          fill="url(#shirt)"
          stroke="#101920"
          strokeWidth="3"
        />
        <path
          d="M138 248Q162 278 206 286L201 342M284 247L243 288L249 342"
          fill="none"
          stroke="#768996"
          strokeWidth="3"
        />
      </g>
      <g className="face">
        <path
          d="M143 112Q149 49 220 57Q285 53 284 145L278 191Q263 240 223 237Q164 225 150 173Z"
          fill="url(#skin)"
        />
        <path d="M150 140Q122 116 132 160Q138 181 156 174" fill="#c3724e" />
        <path
          d="M145 145Q121 100 139 74Q115 60 154 57Q142 31 180 39Q198 10 238 24Q291 15 298 52Q319 70 280 91L272 70Q244 89 189 83L165 103L160 155Z"
          fill="#16212b"
        />
        <path
          d="M151 76Q198 25 257 40Q195 43 151 76M196 71Q250 62 285 40Q269 65 196 71"
          fill="#384551"
        />
        <path
          d="M153 134Q171 178 190 179Q219 155 260 176Q279 175 284 137L284 182Q281 219 252 238Q225 251 188 226Q147 208 153 134"
          fill="#1c232b"
        />
        <path
          d="M173 118Q191 106 211 117M246 115Q264 105 277 116"
          fill="none"
          stroke="#302325"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <g className="eyes">
          {[194, 262].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="133" rx="11" ry="7" fill="#fff3df" />
              <circle cx={x + 1} cy="133" r="7" fill="#241e21" />
              <circle cx={x + 3} cy="131" r="2" fill="white" />
            </g>
          ))}
        </g>
        <path
          d="M233 131L241 155Q236 161 225 158"
          fill="none"
          stroke="#ad5c3a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M205 183Q227 189 255 181Q234 213 205 183"
          fill="#fff8ee"
          className="mouth"
        />
        <path
          d="M213 212Q232 219 249 209"
          fill="none"
          stroke="#3a4347"
          strokeWidth="4"
        />
      </g>
      <g transform="translate(41 94) rotate(-12)">
        <rect width="68" height="62" rx="17" fill="#fff" stroke="#dce3de" />
        <g
          transform="translate(34 31)"
          stroke="#087e78"
          fill="none"
          strokeWidth="2"
        >
          {[0, 60, 120].map((a) => (
            <ellipse key={a} rx="23" ry="9" transform={"rotate(" + a + ")"} />
          ))}
        </g>
        <circle cx="34" cy="31" r="4" fill="#087e78" />
      </g>
      <g transform="translate(319 220) rotate(10)">
        <rect width="58" height="58" rx="14" fill="#2464ad" />
        <text x="11" y="44" fill="white" fontSize="30" fontWeight="800">
          TS
        </text>
      </g>
      <path
        d="M343 49v32m-16-16h32M65 255v22m-11-11h22"
        stroke="#087e78"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Guide() {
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
        levels[selected]?.[Math.floor(audio.current.currentTime * 20)] || 0,
      );
      node.style.setProperty("--jaw", String(0.2 + level * 0.11));
    }, 40);
    return () => {
      clearInterval(timer);
      node.style.removeProperty("--jaw");
    };
  }, [selected, playing]);
  function choose(i) {
    const a = audio.current;
    if (selected === i && !a.paused) {
      a.pause();
      return;
    }
    if (selected !== i) {
      a.src = "/" + i + ".mp3";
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
      aria-label="Audio introduction"
    >
      <button
        className="art"
        aria-label="Play or pause introduction"
        onClick={() => choose(0)}
      >
        <Portrait />
      </button>
      <div className="choices">
        {["Meet me", "My skills", "How I help"].map((label, i) => (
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
          <small>{failed ? "Audio unavailable" : "AI narration"}</small>{" "}
          {data.answers[selected]}{" "}
          <button
            onClick={() => {
              audio.current.pause();
              set(-1);
            }}
          >
            Close
          </button>
        </div>
      )}
    </aside>
  );
}
