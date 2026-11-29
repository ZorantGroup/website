import { useEffect, useState } from "react";
import { Arrow } from "./Brand";

const slides = [
  {
    image: "/business-technology-team.jpg",
    position: "70% center",
    alt: "Developers working on business software in a modern office",
    label: "Business technology",
    title: "Practical technology for",
    accent: "better business.",
    text: "Software, websites, hosting, and digital services designed to improve everyday operations and support steady growth.",
  },
  {
    image: "/E-Commerce%20Strategy%20Meeting.png",
    position: "center",
    alt: "Business team discussing an e-commerce strategy",
    label: "E-commerce solutions",
    title: "Build online stores",
    accent: "around your customers.",
    text: "Create professional storefronts and manage products, orders, and online sales through a practical digital commerce solution.",
  },
  {
    image: "/web-digital-planning.jpg",
    position: "65% center",
    alt: "Designer mapping out website and app wireframes on a planning board",
    label: "Web and digital services",
    title: "A clearer path from",
    accent: "idea to delivery.",
    text: "We combine practical planning, responsive development, hosting, and digital support with direct communication.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1636647677481-f134fda3f408?auto=format&fit=crop&fm=jpg&q=82&w=2200",
    alt: "Digital marketing team working together on laptops",
    label: "Digital growth",
    title: "Reach customers with",
    accent: "a stronger presence.",
    text: "Web design, digital marketing, and dependable hosting come together to help your business communicate clearly and grow online.",
  },
];

export default function Hero() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(
      () => setActive((value) => (value + 1) % slides.length),
      5500,
    );
    return () => clearInterval(timer);
  }, []);
  const slide = slides[active];
  return (
    <section className="hero hero-overlay-carousel" id="home">
      <div className="hero-bg" key={`image-${active}`}>
        <img
          src={slide.image}
          alt={slide.alt}
          style={{ objectPosition: slide.position || "center" }}
        />
      </div>
      <div className="hero-gradient" />
      <div
        className="container hero-overlay-content hero-animate"
        key={`copy-${active}`}
      >
        <span className="eyebrow">{slide.label}</span>
        <h1>
          {slide.title} <em>{slide.accent}</em>
        </h1>
        <p>{slide.text}</p>
        <div className="actions">
          <a className="button button-gold" href="#services">
            Explore Services <Arrow />
          </a>
          <a className="button button-outline" href="#contact">
            Contact Us
          </a>
        </div>
      </div>
      <div className="hero-pagination" aria-label="Hero slides">
        {slides.map((item, index) => (
          <button
            className={index === active ? "active" : ""}
            onClick={() => setActive(index)}
            aria-label={`Show slide ${index + 1}`}
            aria-current={index === active ? "true" : undefined}
            key={item.title}
          >
            0{index + 1}
          </button>
        ))}
      </div>
    </section>
  );
}
