import { services } from "../data/content";
import ScrollReveal from "./ScrollReveal";
import "./home.css";

const iconPaths = [
  <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 4v16M14 13h3M14 17h3"/></>,
  <><path d="M3 5h2l2.2 9.2a2 2 0 0 0 2 1.5h7.6a2 2 0 0 0 2-1.6L20 8H7"/><circle cx="10" cy="20" r="1"/><circle cx="17" cy="20" r="1"/></>,
  <><path d="m3 10 9-5 9 5-9 5-9-5Z"/><path d="M7 12.2V17c3 2.3 7 2.3 10 0v-4.8M21 10v6"/></>,
  <><path d="M4 19V5M4 19h16"/><path d="m7 15 4-4 3 2 5-6"/><path d="M15 7h4v4"/><circle cx="11" cy="11" r="1"/></>,
  <><path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/></>,
  <><path d="M7 18h10a4 4 0 0 0 .7-7.9A6 6 0 0 0 6.2 9 4.5 4.5 0 0 0 7 18Z"/><path d="M9 14h6"/></>,
];

export function ServiceIcon({ index }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[index]}</svg>;
}

const tags = ["Operations", "Commerce", "Education", "Marketing", "Web", "Infrastructure"];

export default function Services() {
  return <section className="zh-services" id="services" aria-labelledby="services-title"><div className="container">
    <ScrollReveal className="zh-section-head"><h2 id="services-title">Everything your business needs, in one place</h2><p>Focused solutions for businesses, schools, and growing organisations.</p></ScrollReveal>
    <div className="zh-service-grid">{services.map((service,index) => { const isHosting = service.title === "Hosting Services"; return <ScrollReveal as="article" className="zh-service-card" delay={(index%3)*100} key={service.title}>
      <span className="zh-tag">{tags[index]}</span>
      <div className="zh-service-icon"><ServiceIcon index={index}/></div>
      <h3>{service.title}</h3><p>{service.text}</p>
      <a href={isHosting ? "/hosting-services" : `/get-a-quote?service=${encodeURIComponent(service.title)}`}>{isHosting ? "View plans" : "Get a quote"} <span aria-hidden="true">→</span></a>
    </ScrollReveal>})}</div>
  </div></section>;
}
