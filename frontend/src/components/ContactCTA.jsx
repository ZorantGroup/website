import ScrollReveal from "./ScrollReveal";
import "./home.css";

export default function ContactCTA() {
  return (
    <section id="contact" className="zh-cta">
      <ScrollReveal className="container zh-cta-inner">
        <h2>Let's build your next big idea</h2>
        <p>
          Tell us about your project. We'll help you explore the right
          technology solution for your business.
        </p>
        <div className="zh-cta-actions">
          <a className="button button-gold" href="/get-a-quote">
            Get a quote <span aria-hidden="true">→</span>
          </a>
          <a
            className="zh-outline-button zh-outline-light"
            href="mailto:info@zoranttechnology.com?subject=Project%20Inquiry"
          >
            Email us <span aria-hidden="true">›</span>
          </a>
        </div>
      </ScrollReveal>
    </section>
  );
}
