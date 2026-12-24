import React, { useState } from "react";
import { Copy, ArrowUpRight } from "lucide-react";
import data from "./resumeData.json";
export default function Contact() {
  const enabled =
    import.meta.env.PROD && import.meta.env.VITE_NETLIFY_FORMS === "true";
  const [status, set] = useState(""),
    [copy, label] = useState("Copy email");
  async function submit(e) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const values = new FormData(form);
    if (!values.get("name").trim() || !values.get("message").trim()) {
      set("invalid");
      return;
    }
    set("sending");
    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(values),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw Error();
      form.reset();
      set("done");
    } catch {
      set("error");
    }
  }
  return (
    <footer id="contact">
      <div className="wrap columns">
        <div>
          <small>Contact</small>
          <h2>Let’s talk.</h2>
          <p>
            Have a role in mind or a project that needs a frontend engineer?
            Tell me what you’re building.
          </p>
          <strong>{data.email}</strong>{" "}
          <button
            className="copy"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(data.email);
                label("Copied!");
              } catch {
                label("Select the email to copy");
              }
            }}
          >
            <Copy />
            {copy}
          </button>
          <div className="row">
            {[
              ["GitHub", data.github],
              ["Instagram", data.instagram],
              ["Back to top", "#home"],
            ].map(([name, url]) => (
              <a key={name} href={url}>
                {name} <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
        {enabled && (
          <form name="enquiry" onSubmit={submit}>
            <input type="hidden" name="form-name" value="enquiry" />
            <input type="hidden" name="extra" />
            <label>
              Name
              <input name="name" required maxLength="90" autoComplete="name" />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                required
                maxLength="254"
                autoComplete="email"
              />
            </label>
            <label>
              Message
              <textarea name="message" rows="4" required maxLength="3000" />
            </label>
            <button disabled={status === "sending"} className="primary">
              {status === "sending" ? "Sending…" : "Send message"}{" "}
              <ArrowUpRight />
            </button>
            <div role="status">
              {
                {
                  done: "Thanks! Your message was submitted.",
                  error:
                    "Could not confirm delivery. Please use the email shown here.",
                  invalid: "Please enter your name and message.",
                }[status]
              }
            </div>
          </form>
        )}
      </div>
    </footer>
  );
}
