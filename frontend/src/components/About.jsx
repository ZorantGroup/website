import ScrollReveal from "./ScrollReveal";
import "./home.css";

const facts = [
  { title: "Who we are", text: "The IT services division of Zorant Group Private Limited, based in Kolkata." },
  { title: "What we do", text: "Software, websites, hosting, and digital marketing for growing organisations." },
  { title: "Who we serve", text: "Businesses, schools, and institutions that want technology that simply works." },
];

export default function About() {
  return (
    <section id="about" className="zh-who" aria-label="Who we are">
      <div className="container zh-who-grid">
        {facts.map((f, i) => (
          <ScrollReveal as="div" delay={i * 100} key={f.title}>
            <h2>{f.title}</h2>
            <p>{f.text}</p>
          </ScrollReveal>
        ))}
        <a className="zh-who-link" href="/about">
          More about us <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
