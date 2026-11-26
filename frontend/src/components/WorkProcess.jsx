
import { useState } from "react";
import ScrollReveal from "./ScrollReveal";

const benefits = [
  {
    number: "01",
    title: "We Understand First",
    description:
      "We take time to understand your business goals, challenges, and requirements before recommending the right technology solutions.",
  },
  {
    number: "02",
    title: "Solutions Built for Real Needs",
    description:
      "We focus on practical software and digital solutions tailored to your workflows, priorities, and business requirements.",
  },
  {
    number: "03",
    title: "We Work with Clarity",
    description:
      "We believe in clear communication and collaboration throughout planning, development, and project delivery.",
  },
];

export default function WorkProcess() {
  const [activeIndex, setActiveIndex] = useState(0);

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section
      aria-labelledby="why-zorant-title"
      className="bg-white py-12 md:py-16"
    >
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">

        {/* LEFT CONTENT */}
        <ScrollReveal className="lg:pt-4">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-[#C79B50]" />
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#B88B49]">
              Why Choose Zorant
            </span>
          </div>

          <h2
            id="why-zorant-title"
            className="mt-4 max-w-lg text-3xl font-bold leading-tight tracking-tight text-[#112B3C] sm:text-4xl"
          >
            Technology Built Around{" "}
            <span className="text-[#B88B49]">
              Your Business.
            </span>
          </h2>

          <p className="mt-4 max-w-md text-[15px] leading-7 text-slate-600">
            We believe technology should make business
            easier, not more complicated. Our approach
            focuses on understanding your needs and
            delivering practical digital solutions.
          </p>
        </ScrollReveal>

        {/* RIGHT ACCORDION */}
        <ScrollReveal delay={100} className="divide-y divide-gray-200 border-y border-gray-200">

          {benefits.map((item, index) => {
            const isOpen = activeIndex === index;

            return (
              <ScrollReveal as="div" key={item.number} delay={index * 100}>
                <h3>
                  <button
                    type="button"
                    onClick={() => toggleAccordion(index)}
                    aria-expanded={isOpen}
                    aria-controls={`benefit-panel-${index}`}
                    id={`benefit-trigger-${index}`}
                    className="flex w-full items-center gap-4 py-5 text-left sm:gap-6"
                  >
                    <span className="text-sm font-bold text-[#C79B50]">
                      {item.number}
                    </span>

                    <span className="flex-1 text-base font-semibold text-[#112B3C] sm:text-lg">
                      {item.title}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xl transition-all duration-300 ${
                        isOpen
                          ? "rotate-45 border-[#C79B50] bg-[#C79B50] text-white"
                          : "border-gray-300 text-[#112B3C]"
                      }`}
                    >
                      +
                    </span>
                  </button>
                </h3>

                {/* Animated Content */}
                <div
                  id={`benefit-panel-${index}`}
                  role="region"
                  aria-labelledby={`benefit-trigger-${index}`}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${
                    isOpen
                      ? "grid-rows-[1fr]"
                      : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="pb-5 pl-8 pr-10 text-sm leading-7 text-slate-600 sm:pl-11 sm:text-[15px]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
