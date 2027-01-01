import Landing from "./components/Landing";
import Field from "./components/Field";
import { validate } from "./lib/validation";
import React, { useState, useRef } from "react";
import { Copy, Send, CheckCircle2, Mail } from "lucide-react";
import { SiGithub, SiInstagram } from "react-icons/si";
import { FaMedium } from "react-icons/fa6";
import { useLanguage } from "./Language";

export default function Contact() {
  const { t, data } = useLanguage();
  const [status, set] = useState(""),
    [copy, label] = useState("copy");
  const [errors, setErrors] = useState({});
  const errorFor = (name) => errors[name] && t(errors[name]);
  const sending = useRef(false);
  async function submit(e) {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    const values = new FormData(form);
    const problems = validate(values);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      set("");
      form.elements.namedItem(first).focus();
      return;
    }
    if (import.meta.env.DEV) {
      set("preview");
      return;
    }
    sending.current = true;
    set("sending");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(values),
        signal: controller.signal,
      });
      // A static host may return the entire app shell instead of processing a POST.
      if (!response.ok || (await response.text()).includes('id="root"'))
        throw Error();
      form.reset();
      set("done");
    } catch {
      set("error");
    } finally {
      clearTimeout(timer);
      sending.current = false;
    }
  }
  return (
    <footer id="contact">
      <div className="wrap columns">
        <div>
          <Landing>
            <small>{t("contact")}</small>
            <h2>{t("contactAction")}<span>.</span></h2>
          </Landing>
          <p>{t("contactPrompt")}</p>
          <div className="mail">
            <Mail />
            {data.email}
          </div>
          <button
            className="copy"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(data.email);
                label("copied");
                setTimeout(() => label("copy"), 2000);
              } catch {
                label("manual");
              }
            }}
          >
            <Copy />
            {copy === "copy"
              ? t("copyEmail")
              : copy === "copied"
                ? t("copied")
                : t("manualCopy")}
          </button>
          <div className="row">
            {[
              ["GitHub", data.github, SiGithub],
              ["Instagram", data.instagram, SiInstagram],
              [t("blog"), data.blog, FaMedium],
            ].map(([name, url, Icon]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer">
                <Icon />
                {name}
              </a>
            ))}
          </div>
        </div>
        <div className="enquiry">
          {status === "done" ? (
            <div
              className="receipt"
              role="status"
              ref={(el) => el?.focus()}
              tabIndex={-1}
            >
              <CheckCircle2 />
              <h3>{t("thanksForReachingOut")}</h3>
              <p>{t("confirmation")}</p>
              <button className="outline" onClick={() => set("")}>
                {t("sendAnotherMessage")}
              </button>
            </div>
          ) : (
            <form
              name="enquiry"
              noValidate
              method="post"
              action="/"
              onSubmit={submit}
              onInput={(event) => {
                const field = event.target.name;
                if (errors[field]) {
                  const next = validate(new FormData(event.currentTarget));
                  setErrors({ ...errors, [field]: next[field] });
                }
              }}
              aria-label={t("contactYogesh")}
            >
              <input type="hidden" name="form-name" value="enquiry" />
              <label hidden>
                {t("leaveBlank")}
                <input name="extra" tabIndex={-1} autoComplete="off" />
              </label>
              <fieldset disabled={status === "sending"}>
                <Field
                  name="name"
                  label={t("name")}
                  error={errorFor("name")}
                  autoComplete="name"
                  maxLength={90}
                />
                <Field
                  name="email"
                  label={t("email")}
                  error={errorFor("email")}
                  autoComplete="email"
                  type="email"
                  maxLength={254}
                />
                <Field
                  name="phone"
                  label={t("phoneWhatsappOptional")}
                  error={errorFor("phone")}
                  autoComplete="tel"
                  type="tel"
                  required={false}
                  maxLength={26}
                />
                <Field
                  name="message"
                  label={t("message")}
                  error={errorFor("message")}
                  multiline
                  rows={4}
                  maxLength={3000}
                />
                <button type="submit" className="primary">
                  {status === "sending" ? t("sending") : t("sendMessage")}{" "}
                  <Send />
                </button>
              </fieldset>
              <div role="status">
                {
                  {
                    preview: t("localPreview"),
                    error: t("submissionError"),
                  }[status]
                }
              </div>
            </form>
          )}
        </div>
      </div>
    </footer>
  );
}
