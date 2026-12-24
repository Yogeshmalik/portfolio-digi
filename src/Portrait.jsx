import React from "react";
import poster from "./yogesh-8.webp";

// Transparent first frame of the same scene, also used without WebGL.
export default function Portrait() {
  return (
    <img
      src={poster}
      alt=""
      aria-hidden="true"
      width="980"
      height="795"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    />
  );
}
