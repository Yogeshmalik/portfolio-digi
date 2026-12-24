import React, { useState, useRef } from "react";
import { Copy, Send, CheckCircle2, Mail } from "lucide-react";
import { SiGithub, SiInstagram, SiMedium } from "react-icons/si";
import { useLanguage } from "./Language";

export default function Contact() {
  const { t, data } = useLanguage();
  const [status, set] = useState(""),
    [copy, label] = useState("copy");
  const sending = useRef(false);
  async function submit(e) {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    if (!form.elements.email.validity.valid) {
      set("email");
      return;
    }
    const values = new FormData(form);
    if (!values.get("name").trim() || !values.get("message").trim()) {
      set("invalid");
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
          <small>{t("Contact", "संपर्क")}</small>
          <h2>{t("Let’s talk.", "बात करते हैं।")}</h2>
          <p>
            {t(
              "Hiring for your team or looking for help with a project? Tell me what you’re building and where you need a hand.",
              "टीम के लिए किसी की तलाश है या प्रोजेक्ट में मदद चाहिए? बताइए आप क्या बना रहे हैं और मैं कहाँ मदद कर सकता हूँ।",
            )}
          </p>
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
              ? t("Copy email", "ईमेल कॉपी करें")
              : copy === "copied"
                ? t("Copied!", "कॉपी हो गया")
                : t(
                    "Select the email above to copy",
                    "ऊपर वाला ईमेल चुनकर कॉपी करें",
                  )}
          </button>
          <div className="row">
            {[
              ["GitHub", data.github, SiGithub],
              ["Instagram", data.instagram, SiInstagram],
              [t("Blog", "ब्लॉग"), data.blog, SiMedium],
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
              <h3>{t("Thanks for reaching out.", "संपर्क करने के लिए धन्यवाद।")}</h3>
              <p>
                {t(
                  "Your message was submitted. I’ll reply to the email you provided.",
                  "आपका संदेश भेज दिया गया है। मैं आपके दिए हुए ईमेल पर जवाब दूँगा।",
                )}
              </p>
              <button className="outline" onClick={() => set("")}>
                {t("Send another message", "एक और संदेश भेजें")}
              </button>
            </div>
          ) : (
            <form
              name="enquiry"
              noValidate
              method="post"
              action="/"
              onSubmit={submit}
              aria-label={t("Contact Yogesh", "योगेश से संपर्क करें")}
            >
              <input type="hidden" name="form-name" value="enquiry" />
              <label hidden>
                {t("Leave blank", "खाली छोड़ें")}
                <input name="extra" tabIndex={-1} autoComplete="off" />
              </label>
              <fieldset disabled={status === "sending"}>
                <label>
                  {t("Name", "नाम")}
                  <input
                    name="name"
                    required
                    maxLength="90"
                    autoComplete="name"
                  />
                </label>
                <label>
                  {t("Email", "ईमेल")}
                  <input
                    name="email"
                    type="email"
                    required
                    maxLength="254"
                    autoComplete="email"
                  />
                </label>
                <label>
                  {t("Message", "संदेश")}
                  <textarea name="message" rows="4" required maxLength="3000" />
                </label>
                <button type="submit" className="primary">
                  {status === "sending"
                    ? t("Sending…", "भेज रहे हैं…")
                    : t("Send message", "संदेश भेजें")}{" "}
                  <Send />
                </button>
              </fieldset>
              <div role="status">
                {
                  {
                    preview: t(
                      "Local preview only. Messages can be sent on the deployed site.",
                      "यह लोकल प्रीव्यू है। संदेश लाइव वेबसाइट से ही भेजा जा सकता है।",
                    ),
                    error: t(
                      "Could not confirm submission. Your message is still here. Please try again or use the email shown.",
                      "संदेश भेजे जाने की पुष्टि नहीं हुई। आपका लिखा संदेश यहीं है। दोबारा कोशिश करें या दिए गए पते पर ईमेल करें।",
                    ),
                    email: t(
                      "Enter a valid email address.",
                      "सही ईमेल पता लिखें।",
                    ),
                    invalid: t(
                      "Please enter your name and message.",
                      "कृपया नाम और संदेश लिखें।",
                    ),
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
