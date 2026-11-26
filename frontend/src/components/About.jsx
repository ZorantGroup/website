import ScrollReveal from "./ScrollReveal";

export default function About() {
  return (
    <section id="about" className="overflow-hidden bg-[#f8f9fa]">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-6 pt-8 md:grid-cols-2 md:gap-10 md:pt-10 lg:px-10">
        {/* Left Image */}
        <ScrollReveal direction="left" className="flex items-end justify-center self-end md:justify-start">
          <img
            src="/zorant-about-person.png"
            alt="Business professional holding a laptop"
            width="693"
            height="777"
            className="h-auto max-h-[300px] w-full max-w-[320px] object-contain object-bottom md:max-h-[350px] md:max-w-[370px] md:-translate-x-8"
            loading="lazy"
          />
        </ScrollReveal>

        {/* Right Content */}
        <ScrollReveal delay={100} className="pb-10 md:py-6">
          <span className="text-xs font-semibold uppercase tracking-[2px] text-[#C79B50]">
            Get to Know Us
          </span>

          <h2 className="mt-2 text-3xl font-bold leading-tight text-[#112b3c] md:text-4xl">
            About Zorant Technology
          </h2>

          <div className="my-4 h-[3px] w-16 bg-[#C79B50]" />

          <p className="text-[15px] leading-7 text-gray-600">
            Zorant Technology is the IT services division of Zorant Group
            Private Limited, based in Kolkata. We provide practical software and
            digital solutions for businesses and educational institutions.
          </p>

          <p className="mt-3 text-[15px] leading-7 text-gray-600">
            From ERP systems to modern websites, we help businesses simplify
            operations and strengthen their digital presence.
          </p>

          <a
            href="/about"
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#112b3c] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#254b60]"
          >
            Read More <span aria-hidden="true">→</span>
          </a>
        </ScrollReveal>
      </div>
    </section>
  );
}
