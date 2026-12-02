import { useEffect, useRef, useState } from "react";
import { services } from "../data/content";
import "./chat.css";

/*
  Client assistant (frontend-only).
  Answers come from simple keyword rules below. To use a real AI model later,
  replace getReply() with a call to a backend endpoint (never put API keys here).
*/

const CONTACT = {
  phone: "+91 9007003794",
  email: "info@zoranttechnology.com",
  address: "32/3/J Gariahat Road, South Kolkata – 700031",
};

const quickReplies = ["Our services", "Get a quote", "Hosting plans", "Contact details"];

const quoteLink = (title) => `/get-a-quote?service=${encodeURIComponent(title)}`;

function getReply(text) {
  const q = text.toLowerCase().replace(/-/g, "");
  const has = (...words) => words.some((w) => q.includes(w));

  const service = services.find((s) =>
    s.title.toLowerCase().replace(/-/g, "").split(/[^a-z]+/).some((w) => w.length > 2 && !["solutions", "services", "systems", "management", "design", "development"].includes(w) && q.includes(w)),
  );
  if (has("hosting", "domain", "server")) {
    return {
      text: "We offer website hosting and domain services for businesses. You can see the plans on our hosting page.",
      links: [{ label: "View hosting plans", href: "/hosting-services" }],
      options: ["Pricing", "Contact details"],
    };
  }
  if (service) {
    return {
      text: `${service.title}: ${service.text} Would you like a quote for it?`,
      links: [{ label: `Get a quote for ${service.title}`, href: quoteLink(service.title) }],
      options: ["Pricing", "Timeline", "Other services"],
    };
  }
  if (has("service", "offer", "what do you", "provide")) {
    return {
      text: "Here's what we do. Tap one to learn more:",
      options: services.map((s) => s.title),
    };
  }
  if (has("quote", "how much", "price", "cost", "pricing", "budget", "charge", "rate")) {
    return {
      text: "Pricing depends on your requirements. Share a few details in the quote form and our team will get back to you.",
      links: [{ label: "Get a quote", href: "/get-a-quote" }],
      options: ["Our services", "Timeline"],
    };
  }
  if (has("contact", "phone", "call", "email", "mail", "address", "where", "location", "office", "reach")) {
    return {
      text: "You can reach us here. Tap to call, email, or open the map:",
      links: [
        { label: `📞 ${CONTACT.phone}`, href: `tel:${CONTACT.phone.replace(/\s/g, "")}` },
        { label: `✉️ ${CONTACT.email}`, href: `mailto:${CONTACT.email}` },
        { label: `📍 ${CONTACT.address}`, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`, external: true },
      ],
    };
  }
  if (has("time", "how long", "deadline", "deliver", "timeline")) {
    return {
      text: "Timelines depend on scope. Websites usually take a few weeks; ERP or school systems take longer. We share a clear schedule after the planning call.",
      links: [{ label: "Start with a quote", href: "/get-a-quote" }],
    };
  }
  if (has("support", "maintenance", "after launch", "help")) {
    return { text: "Yes, we provide ongoing support, hosting, and improvements after launch. Tell us what you need help with." };
  }
  if (has("about", "who are", "company", "zorant")) {
    return {
      text: "Zorant Technology is the IT services division of Zorant Group Private Limited, based in Kolkata.",
      links: [{ label: "Read more", href: "/about" }],
    };
  }
  if (has("my quote", "status", "login", "account")) {
    return {
      text: "You can log in to see your submitted quotes and their status.",
      links: [{ label: "My quotes", href: "/my-quotes" }],
    };
  }
  if (/\b(hi|hello|hey|namaste)\b/.test(q)) {
    return { text: "Hello! How can I help you today?", options: ["Our services", "Get a quote", "Contact details"] };
  }
  if (has("thank")) return { text: "You're welcome! Anything else I can help with?" };
  return {
    text: "I'm not sure about that one. Our team can help directly.",
    links: [
      { label: "Get a quote", href: "/get-a-quote" },
      { label: "Email us", href: `mailto:${CONTACT.email}` },
    ],
  };
}

const welcome = {
  from: "bot",
  text: "Hi! I'm the Zorant assistant. Ask me about our services, pricing, hosting, or how to reach us.",
  options: ["Our services", "Get a quote", "Hosting plans", "Contact details"],
};

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([welcome]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const openFromSupportPage = () => setOpen(true);
    window.addEventListener("zorant-open-chat", openFromSupportPage);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("zorant-open-chat", openFromSupportPage);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const send = (text) => {
    const clean = text.trim();
    if (!clean || typing) return;
    setMessages((m) => [...m, { from: "user", text: clean }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, { from: "bot", ...getReply(clean) }]);
      setTyping(false);
    }, 600);
  };

  return (
    <div className="zc-root">
      {open && (
        <section className="zc-panel" role="dialog" aria-label="Zorant assistant">
          <header className="zc-head">
            <img src="/zorant-logo-exact.png" alt="" />
            <div>
              <strong>Zorant Assistant</strong>
              <small><span className="zc-dot" /> Online</small>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </header>

          <div className="zc-list" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`zc-msg zc-${m.from}`}>
                <p>{m.text}</p>
                {m.links && (
                  <div className="zc-links">
                    {m.links.map((l) => (
                      <a key={l.href} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l.label} →</a>
                    ))}
                  </div>
                )}
                {m.options && i === messages.length - 1 && (
                  <div className="zc-options">
                    {m.options.map((o) => (
                      <button type="button" key={o} onClick={() => send(o)}>{o}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="zc-msg zc-bot zc-typing" aria-label="Assistant is typing">
                <span /><span /><span />
              </div>
            )}
          </div>

          <div className="zc-quick">
            {quickReplies.map((q) => (
              <button type="button" key={q} onClick={() => send(q)}>{q}</button>
            ))}
          </div>

          <form className="zc-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              aria-label="Your message"
            />
            <button type="submit" aria-label="Send" disabled={!input.trim()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" /></svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="zc-toggle"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat assistant"}
        aria-expanded={open}
      >
        {open ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></svg>
        )}
      </button>
    </div>
  );
}
