import React from "react";
export default function Landing({ children }) {
  return (
    <>
      <div className="landingRow">
        <div>{children}</div>
        <div className="landing" aria-hidden="true" />
      </div>
      <div className="landingNote" />
    </>
  );
}
