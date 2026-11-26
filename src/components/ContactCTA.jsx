
import ScrollReveal from "./ScrollReveal";

export default function ContactCTA() {
  return (
    <section
      id="contact"
      className="border-t border-[#e9e4da] bg-[#F6F4EF]"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center md:py-12 lg:px-8">

        <ScrollReveal className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[2px] text-[#B48A47]">
            Have Something in Mind?
          </span>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#102E3E] sm:text-3xl lg:text-[34px]">
            Let's Build Your Next Big Idea.
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#586875] sm:text-base">
            Tell us about your project. We'll help you
            explore the right technology solution for
            your business.
          </p>
        </ScrollReveal>

        <ScrollReveal
          as="a"
          delay={100}
          href="mailto:info@zorantgroup.com?subject=Project%20Inquiry"
          className="inline-flex shrink-0 items-center justify-center gap-3 rounded-md bg-[#C79B50] px-7 py-3.5 text-sm font-semibold !text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B38842] hover:shadow-md"
        >
          Start a Conversation
          <span aria-hidden="true">→</span>
        </ScrollReveal>

      </div>
    </section>
  );
}
