import React, { useRef, useEffect } from "react";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiClaude,
  SiGooglecloud,
  SiGithubcopilot,
} from "react-icons/si";
import { FaAws } from "react-icons/fa6";
const tools = [
  [SiReact, "#0589a7"],
  [SiNextdotjs, "#10151f"],
  [SiTypescript, "#3076bd"],
  [SiClaude, "#c75530"],
  [FaAws, "#263750"],
  [SiGooglecloud, "#3674da"],
  [SiJavascript, "#ac7600"],
  [SiGithubcopilot, "#5836a1"],
];
export default function Orbit() {
  const track = useRef();
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      track.current?.classList.toggle("paused", !entry.isIntersecting),
    );
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="orbit" aria-hidden="true" ref={track}>
      {tools.map(([Icon, color], i) => (
        <span key={i} style={{ color, animationDelay: -i * 8 + "s" }}>
          <Icon />
        </span>
      ))}
    </div>
  );
}
