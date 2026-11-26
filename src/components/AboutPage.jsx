
// import ScrollReveal from "./ScrollReveal";

// const services = [
//   {
//     number: "01",
//     title: "ERP Solutions",
//     description: "Simplifying business operations.",
//   },
//   {
//     number: "02",
//     title: "E-commerce Solutions",
//     description: "Building digital storefronts.",
//   },
//   {
//     number: "03",
//     title: "School Management Systems",
//     description: "Streamlining education management.",
//   },
//   {
//     number: "04",
//     title: "Digital Marketing",
//     description: "Strengthening your digital presence.",
//   },
//   {
//     number: "05",
//     title: "Web Design & Development",
//     description: "Creating modern web experiences.",
//   },
//   {
//     number: "06",
//     title: "Hosting Services",
//     description: "Supporting website deployment.",
//   },
// ];

// // Temporary demo profiles
// const team = [
//   {
//     name: "Team Member 01",
//     role: "Software Development",
//     image: "https://i.pravatar.cc/400?img=12",
//   },
//   {
//     name: "Team Member 02",
//     role: "UI/UX Design",
//     image: "https://i.pravatar.cc/400?img=47",
//   },
//   {
//     name: "Team Member 03",
//     role: "Project Management",
//     image: "https://i.pravatar.cc/400?img=13",
//   },
//   {
//     name: "Team Member 04",
//     role: "Digital Marketing",
//     image: "https://i.pravatar.cc/400?img=49",
//   },
// ];

// // Sample client placeholders, not actual clients
// const clients = Array.from({ length: 6 }, (_, i) => ({
//   name: `Demo Client ${i + 1}`,
//   image: `https://placehold.co/240x100/f3f5f7/64748b?text=Demo+Logo+${i + 1}`,
// }));

// export default function AboutPage() {
//   return (
//     <div className="w-full bg-white text-[#112b3c]">

//       {/* PAGE BANNER */}
//       <section className="relative h-[190px] overflow-hidden bg-[#112b3c] sm:h-[220px] lg:h-[240px]">

//         <img
//           src="/about-banner.jpg"
//           alt=""
//           className="absolute inset-0 h-full w-full object-cover object-center"
//         />

//         <div className="absolute inset-0 bg-gradient-to-r from-[#0e3041]/90 via-[#0e3041]/60 to-[#0e3041]/20" />

//         <ScrollReveal className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-5 sm:px-6">

//           <span className="mb-3 h-1 w-12 bg-[#c4a46b]" />

//           <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
//             About Us
//           </h1>

//           <nav
//             aria-label="Breadcrumb"
//             className="mt-4 flex w-fit items-center gap-3 rounded-sm bg-white/10 px-4 py-2 text-sm backdrop-blur-sm"
//           >
//             <a
//               href="/"
//               className="text-white transition hover:text-[#c4a46b]"
//             >
//               Home
//             </a>

//             <span
//               aria-hidden="true"
//               className="h-1.5 w-1.5 rounded-full bg-[#c4a46b]"
//             />

//             <span className="text-gray-200" aria-current="page">
//               About Us
//             </span>
//           </nav>
//         </ScrollReveal>
//       </section>

//       {/* ABOUT COMPANY */}
//       <section className="bg-white px-5 sm:px-6">
//         <div className="mx-auto grid max-w-6xl items-center gap-5 md:grid-cols-[40%_60%] md:gap-0">

//           {/* Left Image */}
//           <ScrollReveal direction="left" className="order-2 flex items-end justify-center self-end md:order-1 md:justify-start">
//             <img
//               src="/zorant-about-person.png"
//               alt="Professional holding a laptop"
//               className="block h-auto max-h-[240px] w-auto max-w-full object-contain object-bottom sm:max-h-[280px] md:max-h-[330px] md:-translate-x-4"
//               loading="lazy"
//             />
//           </ScrollReveal>

//           {/* Right Content */}
//           <ScrollReveal delay={100} className="order-1 py-8 md:order-2 md:py-8 md:pl-8 lg:pl-12">

//             <span className="text-xs font-bold uppercase tracking-[2px] text-[#b99862]">
//               Get to Know Us
//             </span>

//             <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-[34px]">
//               Who We Are
//             </h2>

//             <div className="my-4 h-[3px] w-14 bg-[#c4a46b]" />

//             <p className="text-sm leading-7 text-slate-600 sm:text-[15px]">
//               Zorant Technology is the IT services
//               division of Zorant Group Private Limited,
//               based in Kolkata. We provide practical
//               software and digital solutions for businesses
//               and educational institutions.
//             </p>

//             <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-[15px]">
//               Our work spans business management systems,
//               e-commerce, web development, digital marketing,
//               and hosting. We focus on understanding real
//               requirements and creating technology that
//               makes everyday operations simpler.
//             </p>

//             <div className="mt-5 flex flex-wrap gap-2">
//               {[
//                 "Business Solutions",
//                 "Digital Experiences",
//                 "Technology Services",
//               ].map((item) => (
//                 <span
//                   key={item}
//                   className="rounded-full border border-[#e8dcc8] bg-[#faf8f4] px-3 py-1.5 text-xs font-medium text-[#7f633c]"
//                 >
//                   {item}
//                 </span>
//               ))}
//             </div>

//           </ScrollReveal>
//         </div>
//       </section>

//       {/* WHAT WE DO */}
//       <section className="bg-[#f7f8f9] px-5 py-10 sm:px-6 md:py-12">
//         <div className="mx-auto max-w-6xl">

//           <ScrollReveal className="text-center">
//             <span className="text-xs font-bold uppercase tracking-[2px] text-[#b99862]">
//               Our Expertise
//             </span>

//             <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
//               What We Do
//             </h2>

//             <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
//               Practical software and digital services
//               for modern businesses.
//             </p>
//           </ScrollReveal>

//           <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
//             {services.map((service) => (
//               <ScrollReveal
//                 as="article"
//                 delay={(Number(service.number) - 1) % 3 * 100}
//                 key={service.number}
//                 className="group rounded-lg border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#c4a46b] hover:shadow-md"
//               >
//                 <div className="flex items-start gap-4">

//                   <span className="text-sm font-bold text-[#b99862]">
//                     {service.number}
//                   </span>

//                   <div>
//                     <h3 className="text-base font-bold text-[#112b3c]">
//                       {service.title}
//                     </h3>

//                     <p className="mt-1 text-sm leading-6 text-slate-500">
//                       {service.description}
//                     </p>
//                   </div>

//                 </div>
//               </ScrollReveal>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* OUR TEAM */}
//       <section className="bg-white px-5 py-10 sm:px-6 md:py-12">
//         <div className="mx-auto max-w-6xl">

//           <ScrollReveal className="text-center">
//             <span className="text-xs font-bold uppercase tracking-[2px] text-[#b99862]">
//               Behind the Work
//             </span>

//             <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
//               Our Team
//             </h2>

//             <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
//               A place to introduce the people behind
//               Zorant's technology solutions.
//             </p>

//             <p className="mt-2 text-xs font-medium text-[#a07843]">
//               Demo profiles — not actual team members
//             </p>
//           </ScrollReveal>

//           <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
//             {team.map((member) => (
//               <ScrollReveal
//                 as="article"
//                 delay={team.indexOf(member) * 100}
//                 key={member.name}
//                 className="group overflow-hidden rounded-lg border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-md"
//               >

//                 <div className="aspect-[4/3] overflow-hidden bg-[#e9edf0]">
//                   <img
//                     src={member.image}
//                     alt={`Sample portrait: ${member.role}`}
//                     className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
//                     loading="lazy"
//                   />
//                 </div>

//                 <div className="border-t-2 border-[#c4a46b] px-3 py-4 text-center">
//                   <h3 className="text-sm font-bold sm:text-base">
//                     {member.name}
//                   </h3>

//                   <p className="mt-1 text-xs text-slate-500 sm:text-sm">
//                     {member.role}
//                   </p>
//                 </div>

//               </ScrollReveal>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CLIENT PLACEHOLDERS */}
//       <section className="bg-[#f7f8f9] px-5 py-10 sm:px-6 md:py-12">
//         <div className="mx-auto max-w-6xl">

//           <ScrollReveal className="text-center">
//             <span className="text-xs font-bold uppercase tracking-[2px] text-[#b99862]">
//               Business Relationships
//             </span>

//             <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
//               Our Clients
//             </h2>

//             <p className="mt-2 text-xs text-slate-500">
//               Demo logos — not actual Zorant clients
//             </p>
//           </ScrollReveal>

//           <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
//             {clients.map((client) => (
//               <ScrollReveal
//                 key={client.name}
//                 delay={(Number(client.name.match(/\d+/)?.[0]) - 1) % 6 * 80}
//                 className="flex h-[88px] items-center justify-center rounded-lg border border-slate-200 bg-white p-3 transition hover:border-[#c4a46b] hover:shadow-sm"
//               >
//                 <img
//                   src={client.image}
//                   alt={`${client.name} placeholder logo`}
//                   className="max-h-full w-full object-contain"
//                   loading="lazy"
//                 />
//               </ScrollReveal>
//             ))}
//           </div>

//         </div>
//       </section>

//     </div>
//   );
// }








import { useEffect, useRef } from "react";
import ScrollReveal from "./ScrollReveal";
import { ServiceIcon } from "./Services";
import {
  FaLayerGroup,
  FaShoppingBag,
  FaGraduationCap,
  FaBuilding,
  FaLeaf,
  FaBolt,
} from "react-icons/fa";

// SERVICES
const services = [
  {
    number: "01",
    title: "ERP Solutions",
    description: "Simplifying business operations.",
  },
  {
    number: "02",
    title: "E-commerce Solutions",
    description: "Building digital storefronts.",
  },
  {
    number: "03",
    title: "School Management Systems",
    description: "Streamlining education management.",
  },
  {
    number: "04",
    title: "Digital Marketing",
    description: "Strengthening your digital presence.",
  },
  {
    number: "05",
    title: "Web Design & Development",
    description: "Creating modern web experiences.",
  },
  {
    number: "06",
    title: "Hosting Services",
    description: "Supporting website deployment.",
  },
];

// TEMPORARY DEMO TEAM
const team = [
  {
    name: "Team Member 01",
    role: "Software Development",
    image: "https://i.pravatar.cc/400?img=12",
  },
  {
    name: "Team Member 02",
    role: "UI/UX Design",
    image: "https://i.pravatar.cc/400?img=47",
  },
  {
    name: "Team Member 03",
    role: "Project Management",
    image: "https://i.pravatar.cc/400?img=13",
  },
  {
    name: "Team Member 04",
    role: "Digital Marketing",
    image: "https://i.pravatar.cc/400?img=49",
  },
];

// FICTIONAL CLIENT BRANDS - DEMO ONLY
const clients = [
  {
    name: "Nexora Labs",
    type: "Technology",
    Icon: FaLayerGroup,
    color: "bg-blue-50 text-blue-700",
  },
  {
    name: "Altura Retail",
    type: "Retail",
    Icon: FaShoppingBag,
    color: "bg-orange-50 text-orange-700",
  },
  {
    name: "BrightPath",
    type: "Education",
    Icon: FaGraduationCap,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    name: "Skyline Ventures",
    type: "Business",
    Icon: FaBuilding,
    color: "bg-violet-50 text-violet-700",
  },
  {
    name: "Greenfield",
    type: "Digital Solutions",
    Icon: FaLeaf,
    color: "bg-green-50 text-green-700",
  },
  {
    name: "AsterWorks",
    type: "Innovation",
    Icon: FaBolt,
    color: "bg-amber-50 text-amber-700",
  },
];

// CLIENT LOGO CARD
function ClientLogo({ client }) {
  const Icon = client.Icon;

  return (
    <div className="group flex w-[220px] shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#C79B50] hover:shadow-lg sm:w-[245px]">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl transition-transform duration-300 group-hover:scale-110 ${client.color}`}
      >
        <Icon />
      </div>

      <div className="min-w-0">
        <h3 className="truncate text-sm font-extrabold tracking-tight text-[#112B3C] sm:text-base">
          {client.name}
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          {client.type}
        </p>
      </div>
    </div>
  );
}

// INFINITE CLIENT LOGO MARQUEE
function ClientMarquee() {
  const trackRef = useRef(null);
  const groupRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const group = groupRef.current;

    if (!track || !group) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const startAnimation = () => {
      animationRef.current?.cancel();
      animationRef.current = null;

      if (reducedMotion.matches) return;

      const gap =
        parseFloat(window.getComputedStyle(track).gap) || 0;

      const distance =
        group.getBoundingClientRect().width + gap;

      if (!distance) return;

      animationRef.current = track.animate(
        [
          {
            transform: "translate3d(0, 0, 0)",
          },
          {
            transform: `translate3d(-${distance}px, 0, 0)`,
          },
        ],
        {
          duration: 32000,
          iterations: Infinity,
          easing: "linear",
        }
      );
    };

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(startAnimation)
        : null;

    observer?.observe(group);

    reducedMotion.addEventListener?.(
      "change",
      startAnimation
    );

    startAnimation();

    return () => {
      observer?.disconnect();

      reducedMotion.removeEventListener?.(
        "change",
        startAnimation
      );

      animationRef.current?.cancel();
      animationRef.current = null;
    };
  }, []);

  const pauseAnimation = () => {
    animationRef.current?.pause();
  };

  const resumeAnimation = () => {
    animationRef.current?.play();
  };

  return (
    <section className="overflow-hidden bg-[#F7F8F9] px-5 py-10 sm:px-6 md:py-12">
      <div className="mx-auto max-w-6xl">

        {/* SECTION HEADING */}
        <ScrollReveal className="text-center">
          <span className="text-xs font-bold uppercase tracking-[2px] text-[#B99862]">
            Business Relationships
          </span>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#112B3C] sm:text-3xl">
            Our Clients
          </h2>

          <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#C79B50]" />

          <p className="mt-3 text-sm text-slate-500">
            A preview of how client brands will appear.
          </p>

          <p className="mt-1 text-xs font-medium text-[#A07843]">
            Demo brands only — not actual Zorant clients
          </p>
        </ScrollReveal>

        {/* HORIZONTAL LOGO SLIDER */}
        <div
          className="relative mt-7 overflow-hidden py-3"
          onMouseEnter={pauseAnimation}
          onMouseLeave={resumeAnimation}
          onFocusCapture={pauseAnimation}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget
              )
            ) {
              resumeAnimation();
            }
          }}
        >
          {/* LEFT GRADIENT */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#F7F8F9] to-transparent sm:w-24" />

          {/* RIGHT GRADIENT */}
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#F7F8F9] to-transparent sm:w-24" />

          {/* MOVING TRACK */}
          <div
            ref={trackRef}
            className="flex w-max items-center gap-4 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center"
          >
            {/* FIRST SET */}
            <div
              ref={groupRef}
              className="flex shrink-0 items-center gap-4 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center"
            >
              {clients.map((client) => (
                <ClientLogo
                  key={client.name}
                  client={client}
                />
              ))}
            </div>

            {/* DUPLICATE FOR SEAMLESS LOOP */}
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center gap-4 motion-reduce:hidden"
            >
              {clients.map((client) => (
                <ClientLogo
                  key={`duplicate-${client.name}`}
                  client={client}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 hidden text-center text-xs text-slate-400 [@media(hover:hover)]:block">
          Hover over the logos to pause the animation.
        </p>
      </div>
    </section>
  );
}

// MAIN ABOUT PAGE
export default function AboutPage() {
  return (
    <div className="w-full overflow-x-hidden bg-white text-[#112B3C]">

      {/* PAGE BANNER */}
      <section className="relative overflow-hidden bg-[#0E3041]">
        <img
          src="/business-technology-team.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2635] via-[#0E3041]/95 to-[#0E3041]/75" />

        {/* Faint ring in the top-left corner */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full border border-dashed border-[#C79B50]/25"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 py-7 sm:px-6 md:py-8 lg:grid-cols-[1.3fr_0.7fr]">
          {/* LEFT: TEXT */}
          <ScrollReveal>
            <nav
              aria-label="Breadcrumb"
              className="flex w-fit items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs backdrop-blur-sm"
            >
              <a
                href="/"
                className="text-slate-200 transition hover:text-[#E6BE80]"
              >
                Home
              </a>

              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#C79B50]"
              />

              <span
                className="font-semibold text-[#E6BE80]"
                aria-current="page"
              >
                About Us
              </span>
            </nav>

            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-[34px]">
              Technology that makes
              <span className="text-[#E6BE80]"> everyday work simpler.</span>
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">
              Zorant Technology is the IT services division of
              Zorant Group Private Limited, based in Kolkata.
            </p>
          </ScrollReveal>

          {/* RIGHT: LOGO IN RINGS */}
          <ScrollReveal
            delay={150}
            direction="right"
            className="hidden justify-center lg:flex"
          >
            <div
              aria-hidden="true"
              className="relative h-[170px] w-[170px]"
            >
              {/* Outer dashed orbit */}
              <span className="absolute inset-0 rounded-full border border-dashed border-[#C79B50]/45 animate-[spin_40s_linear_infinite] motion-reduce:animate-none" />

              {/* Middle ring */}
              <span className="absolute inset-[22px] rounded-full border border-[#C79B50]/25" />

              {/* Inner dashed orbit, reverse */}
              <span className="absolute inset-[40px] rounded-full border border-dashed border-[#C79B50]/50 animate-[spin_25s_linear_infinite_reverse] motion-reduce:animate-none" />

              {/* Logo coin */}
              <span className="absolute inset-[52px] rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px] shadow-[0_0_50px_rgba(199,155,80,0.45)]">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-white">
                  <img
                    src="/zorant_logo_transparent.png"
                    alt=""
                    className="h-10 w-10 object-contain"
                  />
                </span>
              </span>

              {/* Service chips sitting on the outer orbit */}
              {[
                { label: "ERP", pos: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" },
                { label: "E-commerce", pos: "right-0 top-1/2 translate-x-1/3 -translate-y-1/2" },
                { label: "Web", pos: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2" },
                { label: "Hosting", pos: "left-0 top-1/2 -translate-x-1/3 -translate-y-1/2" },
              ].map((chip) => (
                <span
                  key={chip.label}
                  className={`absolute ${chip.pos} whitespace-nowrap rounded-full border border-[#C79B50]/60 bg-[#0E3041] px-2.5 py-0.5 text-[10px] font-semibold text-[#F3D19A] shadow-md`}
                >
                  {chip.label}
                </span>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ABOUT COMPANY */}
      <section className="bg-white px-5 sm:px-6">
        <div className="mx-auto grid max-w-6xl items-center gap-5 md:grid-cols-[40%_60%] md:gap-0">

          {/* LEFT IMAGE */}
          <ScrollReveal
            direction="left"
            className="order-2 flex items-end justify-center self-end md:order-1 md:justify-start"
          >
            <img
              src="/zorant-about-person.png"
              alt="Professional holding a laptop"
              className="block h-auto max-h-[240px] w-auto max-w-full object-contain object-bottom sm:max-h-[280px] md:max-h-[330px] md:-translate-x-4"
              loading="lazy"
            />
          </ScrollReveal>

          {/* RIGHT CONTENT */}
          <ScrollReveal
            delay={100}
            className="order-1 py-8 md:order-2 md:py-8 md:pl-8 lg:pl-12"
          >
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#B99862]">
              Get to Know Us
            </span>

            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-[34px]">
              Who We Are
            </h2>

            <div className="my-4 h-[3px] w-14 bg-[#C4A46B]" />

            <p className="text-sm leading-7 text-slate-600 sm:text-[15px]">
              Zorant Technology is the IT services
              division of Zorant Group Private Limited,
              based in Kolkata. We provide practical
              software and digital solutions for businesses
              and educational institutions.
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-[15px]">
              Our work spans business management systems,
              e-commerce, web development, digital marketing,
              and hosting. We focus on understanding real
              requirements and creating technology that
              makes everyday operations simpler.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                "Business Solutions",
                "Digital Experiences",
                "Technology Services",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#E8DCC8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#7F633C]"
                >
                  {item}
                </span>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B2635] via-[#0E3041] to-[#112B3C] px-5 py-10 sm:px-6 md:py-12">
        {/* Faint rings in the corners */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full border border-dashed border-[#C79B50]/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full border border-[#C79B50]/10"
        />

        <div className="relative mx-auto max-w-6xl">

          <ScrollReveal className="text-center">
            <span className="text-sm font-bold uppercase tracking-[2px] text-[#E6BE80] sm:text-[15px]">
              Our Expertise
            </span>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              What We Do
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-slate-300">
              Practical software and digital services
              for modern businesses.
            </p>
          </ScrollReveal>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <ScrollReveal
                as="article"
                delay={(index % 3) * 100}
                key={service.number}
                className="group flex min-h-64 flex-col rounded-xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-[#C79B50]/60 hover:bg-white/[0.07] sm:p-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-[#C79B50] bg-white text-[#B67F34] shadow-[0_0_20px_rgba(199,155,80,0.18)] [&_svg]:h-7 [&_svg]:w-7">
                    <ServiceIcon index={index} />
                  </span>
                  <span className="font-heading text-base font-bold tracking-[0.12em] text-[#E6BE80]">
                    {service.number}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold leading-snug text-white">
                  {service.title}
                </h3>

                <p className="mt-2 text-base leading-7 text-slate-300">
                  {service.description}
                </p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* OUR TEAM */}
      <section className="bg-[#F8F6F1] px-5 py-10 sm:px-6 md:py-12">
        <div className="mx-auto max-w-6xl">

          <ScrollReveal className="text-center">
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#B99862]">
              Behind the Work
            </span>

            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Our Team
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              A place to introduce the people behind
              Zorant's technology solutions.
            </p>

            <p className="mt-2 text-xs font-medium text-[#A07843]">
              Demo profiles — not actual team members
            </p>
          </ScrollReveal>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {team.map((member, index) => (
              <ScrollReveal
                as="article"
                delay={index * 100}
                key={member.name}
                className="group overflow-hidden rounded-lg border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E9EDF0]">
                  <img
                    src={member.image}
                    alt={`Sample portrait: ${member.role}`}
                    className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>

                <div className="border-t-2 border-[#C4A46B] px-3 py-4 text-center">
                  <h3 className="text-sm font-bold sm:text-base">
                    {member.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                    {member.role}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ANIMATED CLIENT LOGOS */}
      <ClientMarquee />

    </div>
  );
}
