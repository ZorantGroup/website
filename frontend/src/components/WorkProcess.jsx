import ScrollReveal from "./ScrollReveal";
import "./home.css";

const benefits = [
  {
    number: "01",
    title: "We understand first",
    description:
      "We take time to understand your business goals, challenges, and requirements before recommending the right technology solutions.",
  },
  {
    number: "02",
    title: "Solutions built for real needs",
    description:
      "We focus on practical software and digital solutions tailored to your workflows, priorities, and business requirements.",
  },
  {
    number: "03",
    title: "We work with clarity",
    description:
      "We believe in clear communication and collaboration throughout planning, development, and project delivery.",
  },
];

export default function WorkProcess() {
  return (
    <section aria-labelledby="why-zorant-title" className="zh-why">
      <div className="container">
        <ScrollReveal className="zh-section-head">
          <h2 id="why-zorant-title">Technology built around your business</h2>
          <p>
            Technology should make business easier, not more complicated.
          </p>
        </ScrollReveal>
        <div className="zh-why-grid">
          {benefits.map((item, index) => (
            <ScrollReveal as="article" delay={index * 100} key={item.number}>
              <span className="zh-why-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
