import { useEffect } from "react";
import { services } from "../data/content";
import { Arrow } from "./Brand";
import { ServiceIcon } from "./Services";
import "./home.css";

const serviceLink = (title) =>
  title === "Hosting Services"
    ? "/hosting-services"
    : `/get-a-quote?service=${encodeURIComponent(title)}`;

export default function Hero() {
  // On phones the services section is hidden, so "/#services" links
  // scroll to the Featured services box instead.
  useEffect(() => {
    const go = () => {
      if (window.location.hash !== "#services" || !window.matchMedia("(max-width: 640px)").matches) return;
      setTimeout(() => document.getElementById("zh-featured-title")?.scrollIntoView({ block: "start" }), 50);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  return (
    <section className="zh-hero" id="home">
      <div className="container zh-hero-grid">
        <div className="zh-hero-copy">
          <h1>
            Your business,
            <br />
            powered by practical technology
          </h1>
          <span className="zh-rule" aria-hidden="true" />
          <p>
            Software, websites, hosting, and digital services from one team in
            Kolkata. Built for businesses and schools of every size, delivered
            with clear communication.
          </p>
          <div className="zh-hero-actions">
            <a className="button button-gold" href="/get-a-quote">
              Get a quote <Arrow />
            </a>
          </div>
        </div>

        <div className="zh-featured" aria-labelledby="zh-featured-title">
          <span className="zh-featured-label" id="zh-featured-title">
            Featured services
          </span>
          <ul>
            {services.map((s, i) => (
              <li key={s.title}>
                <a href={serviceLink(s.title)}>
                  <span className="zh-featured-icon">
                    <ServiceIcon index={i} />
                  </span>
                  <span>
                    <strong>{s.title}</strong>
                    <small>{s.text}</small>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <a className="zh-featured-all" href="#services">
            Explore all services <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}

export function SuiteBand() {
  return (
    <section className="zh-band" aria-labelledby="zh-band-title">
      <div className="container zh-band-grid">
        <div>
          <span className="zh-band-kicker">All-in-one partner</span>
          <h2 id="zh-band-title">Zorant for Business</h2>
          <p>
            Run your operations, online store, school records, website and
            marketing with one team. One point of contact, one plan, from first
            conversation to launch and support.
          </p>
          <a className="button zh-band-button" href="/get-a-quote">
            Start your project <Arrow />
          </a>
        </div>
        <ul className="zh-band-points">
          {[
            ["All services under one roof", "Software, web, hosting and marketing together."],
            ["One dedicated contact", "A single person who knows your project."],
            ["Clear, simple process", "Talk, plan, build, with no surprises."],
          ].map(([title, text]) => (
            <li key={title}>
              <span className="zh-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>
              </span>
              <span>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
