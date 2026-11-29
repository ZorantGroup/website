
// import { useState } from "react";
// import ScrollReveal from "./ScrollReveal";

// // Indicative third-party registrar prices in USD.
// // Replace with approved Zorant prices before publishing.
// const domains = [
//   { ext: ".com", price: 12.08, renewal: 19.98 },
//   { ext: ".net", price: 12.48, renewal: 18.58 },
//   { ext: ".org", price: 8.48, renewal: 18.98 },
//   { ext: ".in", price: 9.98, renewal: 11.98 },
//   { ext: ".biz", price: 8.48, renewal: 28.98 },
//   { ext: ".info", price: 3.98, renewal: 35.98 },
// ];

// const offers = [
//   {
//     number: "01",
//     icon: "◈",
//     title: "Hosting Setup",
//     text: "Get help choosing and configuring a suitable hosting environment for your website.",
//   },
//   {
//     number: "02",
//     icon: "↗",
//     title: "Website Deployment",
//     text: "Deploy your business website with careful configuration and verification.",
//   },
//   {
//     number: "03",
//     icon: "◎",
//     title: "Domain & DNS Assistance",
//     text: "Connect your domain and configure the required DNS records.",
//   },
//   {
//     number: "04",
//     icon: "✧",
//     title: "Hosting Support",
//     text: "Practical assistance with website hosting and deployment-related issues.",
//   },
// ];

// const steps = [
//   {
//     number: "01",
//     title: "Discuss",
//     text: "Understand your website requirements.",
//   },
//   {
//     number: "02",
//     title: "Configure",
//     text: "Prepare your hosting environment.",
//   },
//   {
//     number: "03",
//     title: "Deploy",
//     text: "Publish and verify your website.",
//   },
//   {
//     number: "04",
//     title: "Support",
//     text: "Assist with hosting-related needs.",
//   },
// ];

// export default function HostingServices() {
//   const [domainName, setDomainName] = useState("");
//   const [selectedDomain, setSelectedDomain] = useState(".com");
//   const [error, setError] = useState("");

//   const activeDomain =
//     domains.find((item) => item.ext === selectedDomain) ||
//     domains[0];

//   const handleSearch = (e) => {
//     e.preventDefault();

//     const name = domainName.trim().toLowerCase();

//     // Accept a domain label without its extension.
//     const valid =
//       name.length >= 1 &&
//       name.length <= 63 &&
//       /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(name);

//     if (!valid) {
//       setError(
//         "Enter a valid name without the extension, e.g. mybusiness."
//       );
//       return;
//     }

//     setError("");

//     const fullDomain = `${name}${selectedDomain}`;

//     const url =
//       "https://www.namecheap.com/domains/registration/results/?domain=" +
//       encodeURIComponent(fullDomain);

//     window.open(url, "_blank", "noopener,noreferrer");
//   };

//   return (
//     <main className="overflow-x-hidden bg-white text-[#112B3C]">

//       {/* HERO */}
//       <section className="relative overflow-hidden bg-[#102D3D]">
//         <img
//           src="/website-hosting-concept-with-screen.jpg"
//           alt=""
//           className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
//         />

//         <div className="absolute inset-0 bg-gradient-to-r from-[#102D3D] via-[#102D3D]/90 to-[#102D3D]/40" />

//         <div className="relative mx-auto flex max-w-[1480px] flex-col justify-center px-6 py-12 sm:py-16 lg:min-h-[320px] lg:px-4">
//           <ScrollReveal className="max-w-2xl">

//             <div className="mb-4 flex items-center gap-3">
//               <span className="h-[2px] w-8 bg-[#C79B50]" />
//               <span className="text-xs font-bold uppercase tracking-[2px] text-[#E1B76C]">
//                 Zorant Hosting Services
//               </span>
//             </div>

//             <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
//               Your Website Deserves
//               <span className="block text-[#E0B66E]">
//                 a Strong Foundation.
//               </span>
//             </h1>

//             <p className="mt-4 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
//               From domain setup to website deployment,
//               Zorant helps businesses establish and
//               manage their online presence.
//             </p>

//             <a
//               href="mailto:info@zorantgroup.com?subject=Hosting%20Enquiry"
//               className="mt-6 inline-flex items-center gap-3 rounded-md bg-[#C79B50] px-6 py-3 text-sm font-semibold !text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#B58A45] hover:shadow-lg"
//             >
//               Explore Hosting
//               <span aria-hidden="true">↗</span>
//             </a>

//           </ScrollReveal>
//         </div>
//       </section>

//       {/* DOMAIN SEARCH */}
//       <section className="bg-[#0B2635] px-5 py-10 text-white sm:px-6 lg:py-12">
//         <div className="mx-auto max-w-[1480px]">

//           <ScrollReveal className="mb-7 text-center">
//             <span className="text-xs font-bold uppercase tracking-[2px] text-[#D6AB64]">
//               Start Your Online Journey
//             </span>

//             <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
//               Find Your Perfect Domain
//             </h2>

//             <p className="mt-2 text-sm text-slate-300">
//               Search for a name that represents your business.
//             </p>
//           </ScrollReveal>

//           {/* Search Form */}
//           <ScrollReveal
//             as="form"
//             delay={80}
//             onSubmit={handleSearch}
//             className="mx-auto flex max-w-4xl flex-col gap-2 rounded-lg border border-white/15 bg-white/10 p-2 sm:flex-row"
//           >
//             <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-md bg-white">

//               <span className="pl-4 text-lg text-[#C79B50]">
//                 ◎
//               </span>

//               <input
//                 type="text"
//                 value={domainName}
//                 onChange={(e) => {
//                   setDomainName(e.target.value);
//                   setError("");
//                 }}
//                 placeholder="Enter your domain name"
//                 aria-label="Domain name"
//                 className="h-12 min-w-0 flex-1 bg-white px-3 text-sm text-[#112B3C] outline-none placeholder:text-slate-400"
//                 required
//               />

//               <span className="shrink-0 border-l border-slate-200 px-3 text-sm font-bold text-[#112B3C]">
//                 {selectedDomain}
//               </span>
//             </div>

//             <button
//               type="submit"
//               className="flex h-12 items-center justify-center gap-3 rounded-md bg-[#C79B50] px-7 text-sm font-bold text-white transition-all duration-300 hover:bg-[#B58A45] hover:shadow-lg sm:shrink-0"
//             >
//               Search Domain
//               <span aria-hidden="true">→</span>
//             </button>
//           </ScrollReveal>

//           {error && (
//             <p
//               role="alert"
//               className="mt-3 text-center text-sm text-red-300"
//             >
//               {error}
//             </p>
//           )}

//           {/* Domain Price Cards */}
//           <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
//             {domains.map((domain) => {
//               const active =
//                 selectedDomain === domain.ext;

//               return (
//                 <ScrollReveal
//                   as="button"
//                   key={domain.ext}
//                   delay={domains.indexOf(domain) * 80}
//                   type="button"
//                   onClick={() =>
//                     setSelectedDomain(domain.ext)
//                   }
//                   aria-pressed={active}
//                   className={`group relative overflow-hidden rounded-xl border p-4 text-left transition-all duration-300 hover:-translate-y-2 hover:border-[#C79B50] hover:bg-[#20475A] hover:shadow-[0_12px_28px_rgba(0,0,0,0.25)] sm:p-5 ${
//                     active
//                       ? "border-[#C79B50] bg-[#21475A] shadow-[0_0_0_1px_rgba(199,155,80,0.25)]"
//                       : "border-white/15 bg-[#153748]"
//                   }`}
//                 >
//                   {/* Top Decoration */}
//                   <div className="absolute right-0 top-0 h-12 w-12 translate-x-5 -translate-y-5 rounded-full border border-[#C79B50]/30 transition-transform duration-300 group-hover:scale-150" />

//                   <div className="relative">
//                     <div className="flex items-center justify-between">
//                       <span className="text-2xl font-bold text-white transition-colors group-hover:text-[#F3D19A]">
//                         {domain.ext}
//                       </span>

//                       {active && (
//                         <span className="text-xs text-[#E5BD7B]">
//                           ✓
//                         </span>
//                       )}
//                     </div>

//                     <div className="mt-4">
//                       <span className="text-2xl font-bold text-[#E8C183]">
//                         ${domain.price.toFixed(2)}
//                       </span>

//                       <span className="mt-1 block text-xs text-slate-300">
//                         First year*
//                       </span>
//                     </div>

//                     <div className="mt-4 border-t border-white/15 pt-3">
//                       <span className="block text-xs text-slate-300">
//                         Renewal reference
//                       </span>

//                       <span className="mt-1 block text-sm font-semibold text-white">
//                         ${domain.renewal.toFixed(2)}/yr
//                       </span>
//                     </div>
//                   </div>
//                 </ScrollReveal>
//               );
//             })}
//           </div>

//           {/* Selected Domain */}
//           <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
//             <p className="text-xs text-slate-300">
//               Selected extension:
//               <span className="ml-2 font-bold text-[#E8C183]">
//                 {selectedDomain}
//               </span>
//             </p>

//             <p className="text-xs text-slate-300">
//               Indicative first-year rate:
//               <span className="ml-2 font-bold text-[#E8C183]">
//                 ${activeDomain.price.toFixed(2)} USD
//               </span>
//             </p>
//           </div>

//           <p className="mt-3 text-xs leading-5 text-slate-400">
//             *Illustrative third-party registrar pricing,
//             not confirmed Zorant prices. Rates, renewals,
//             taxes and availability must be verified at
//             the registrar. Search opens Namecheap.
//           </p>
//         </div>
//       </section>

//       {/* WHAT WE OFFER */}
//       <section className="bg-[#F7F8F9] px-5 py-10 sm:px-6 lg:py-12">
//         <div className="mx-auto max-w-[1480px]">

//           <ScrollReveal className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
//             <div>
//               <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">
//                 Our Expertise
//               </span>

//               <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
//                 Hosting Services
//               </h2>
//             </div>

//             <p className="max-w-md text-sm leading-6 text-slate-600">
//               Practical hosting assistance to help
//               businesses get online with confidence.
//             </p>
//           </ScrollReveal>

//           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//             {offers.map((item) => (
//               <ScrollReveal
//                 as="article"
//                 key={item.number}
//                 delay={(Number(item.number) - 1) * 100}
//                 className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-2 hover:border-[#C79B50] hover:shadow-[0_16px_35px_rgba(16,45,61,0.12)]"
//               >
//                 <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#C79B50] transition-transform duration-300 group-hover:scale-x-100" />

//                 <div className="flex items-center justify-between">
//                   <span className="text-xs font-bold tracking-widest text-[#B58A45]">
//                     {item.number}
//                   </span>

//                   <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F5F0E7] text-xl text-[#B58A45] transition-all duration-300 group-hover:rotate-6 group-hover:bg-[#112B3C] group-hover:text-white">
//                     {item.icon}
//                   </span>
//                 </div>

//                 <h3 className="mt-5 text-lg font-bold text-[#112B3C]">
//                   {item.title}
//                 </h3>

//                 <p className="mt-3 text-sm leading-6 text-slate-600">
//                   {item.text}
//                 </p>

//                 <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#B58A45]">
//                   <span>Hosting Assistance</span>
//                   <span className="transition-transform duration-300 group-hover:translate-x-2">
//                     →
//                   </span>
//                 </div>
//               </ScrollReveal>
//             ))}
//           </div>

//         </div>
//       </section>

//       {/* WHY CHOOSE ZORANT */}
//       <section className="bg-white px-5 py-10 sm:px-6 lg:py-12">
//         <div className="mx-auto grid max-w-[1480px] items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">

//           <ScrollReveal>
//             <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">
//               Why Zorant
//             </span>

//             <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
//               More Than Just
//               <span className="block text-[#B58A45]">
//                 Website Hosting.
//               </span>
//             </h2>

//             <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
//               We focus on the practical requirements
//               behind your website, helping with setup,
//               deployment, and hosting-related decisions.
//             </p>
//           </ScrollReveal>

//           <div className="grid gap-3 sm:grid-cols-2">
//             {[
//               "Website-focused setup",
//               "Domain & DNS guidance",
//               "Deployment assistance",
//               "Clear technical communication",
//             ].map((item, index) => (
//               <ScrollReveal
//                 key={item}
//                 delay={index * 100}
//                 className="group flex items-center gap-3 rounded-lg border border-slate-200 bg-[#FAFAF8] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#C79B50] hover:bg-white hover:shadow-md"
//               >
//                 <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#112B3C] text-xs font-bold text-white transition group-hover:bg-[#C79B50]">
//                   0{index + 1}
//                 </span>

//                 <span className="text-sm font-semibold text-[#112B3C]">
//                   {item}
//                 </span>
//               </ScrollReveal>
//             ))}
//           </div>

//         </div>
//       </section>

//       {/* HOW IT WORKS */}
//       <section className="bg-[#F7F8F9] px-5 py-10 sm:px-6 lg:py-12">
//         <div className="mx-auto max-w-[1480px]">

//           <ScrollReveal className="mb-7 text-center">
//             <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">
//               Simple Process
//             </span>

//             <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
//               How It Works
//             </h2>
//           </ScrollReveal>

//           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//             {steps.map((step) => (
//               <ScrollReveal
//                 key={step.number}
//                 delay={(Number(step.number) - 1) * 100}
//                 className="group relative rounded-lg border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C79B50] hover:shadow-md"
//               >
//                 <span className="text-3xl font-bold text-[#D7C09A] transition-colors group-hover:text-[#C79B50]">
//                   {step.number}
//                 </span>

//                 <h3 className="mt-3 text-lg font-bold text-[#112B3C]">
//                   {step.title}
//                 </h3>

//                 <p className="mt-2 text-sm leading-6 text-slate-600">
//                   {step.text}
//                 </p>

//                 <div className="mt-5 h-[2px] w-10 bg-[#C79B50] transition-all duration-300 group-hover:w-full" />
//               </ScrollReveal>
//             ))}
//           </div>

//         </div>
//       </section>

//       {/* FINAL CTA */}
//       <section className="bg-[#112B3C] px-5 py-8 text-white sm:px-6">
//         <ScrollReveal className="mx-auto flex max-w-[1480px] flex-col items-start justify-between gap-5 md:flex-row md:items-center">

//           <div>
//             <h2 className="text-xl font-bold sm:text-2xl">
//               Need Help Getting Your Website Online?
//             </h2>

//             <p className="mt-2 text-sm text-slate-300">
//               Discuss your hosting and deployment
//               requirements with Zorant.
//             </p>
//           </div>

//           <a
//             href="mailto:info@zorantgroup.com?subject=Hosting%20Enquiry"
//             className="inline-flex shrink-0 items-center gap-3 rounded-md bg-[#C79B50] px-6 py-3 text-sm font-semibold !text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#B58A45]"
//           >
//             Get a Hosting Quote
//             <span aria-hidden="true">→</span>
//           </a>

//         </ScrollReveal>
//       </section>

//     </main>
//   );
// }





import { useRef, useState } from "react";
import ScrollReveal from "./ScrollReveal";

// Demo reference prices — not official Zorant pricing
const domains = [
  { ext: ".com", price: 12.08, renewal: 19.98, popular: true },
  { ext: ".net", price: 12.48, renewal: 18.58 },
  { ext: ".org", price: 8.48, renewal: 18.98 },
  { ext: ".in", price: 9.98, renewal: 11.98 },
  { ext: ".biz", price: 8.48, renewal: 28.98 },
  { ext: ".info", price: 3.98, renewal: 35.98 },
];

const services = [
  {
    number: "01",
    title: "Hosting Configuration",
    description:
      "We help you choose and configure a suitable hosting environment based on your website requirements.",
  },
  {
    number: "02",
    title: "Domain & DNS Setup",
    description:
      "Get assistance with domain connection, DNS records, and the essential configurations your website needs.",
  },
  {
    number: "03",
    title: "Website Deployment",
    description:
      "From preparing your application to publishing it online, we help make the deployment process simpler.",
  },
  {
    number: "04",
    title: "Hosting Assistance",
    description:
      "Get practical technical assistance with website hosting, configuration, and deployment-related concerns.",
  },
];

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-7 w-7",
  "aria-hidden": true,
};

const serviceIcons = {
  // Server
  "01": (
    <svg {...iconProps}>
      <rect x="3" y="4" width="18" height="6.5" rx="1.5" />
      <rect x="3" y="13.5" width="18" height="6.5" rx="1.5" />
      <path d="M7 7.25h.01M7 16.75h.01M11 7.25h6M11 16.75h6" />
    </svg>
  ),
  // Globe
  "02": (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  ),
  // Deploy / upload
  "03": (
    <svg {...iconProps}>
      <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" />
      <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
    </svg>
  ),
  // Support headset
  "04": (
    <svg {...iconProps}>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
      <path d="M19 20a3 3 0 0 1-3 2h-2" />
    </svg>
  ),
};

export default function HostingServices() {
  const [domainName, setDomainName] = useState("");
  const [selectedDomain, setSelectedDomain] = useState(".com");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const pickDomain = (ext) => {
    setSelectedDomain(ext);
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const name = domainName.trim().toLowerCase();

    const valid =
      name.length >= 1 &&
      name.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(name);

    if (!valid) {
      setError(
        "Enter a valid domain name without the extension."
      );
      return;
    }

    setError("");

    const fullDomain = `${name}${selectedDomain}`;

    // Redirect to external registrar for availability
    const url =
      "https://www.namecheap.com/domains/registration/results/?domain=" +
      encodeURIComponent(fullDomain);

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="w-full overflow-x-hidden bg-white text-[#112B3C]">

      {/* HERO BANNER */}
      <section className="relative flex min-h-[260px] items-center overflow-hidden bg-[#102D3D] sm:min-h-[300px]">
        <img
          src="/website-hosting-concept-with-screen.jpg"
          alt=""
          width="1920"
          height="998"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#102D3D]/95 via-[#102D3D]/85 to-[#102D3D]/40" />

        <div className="relative mx-auto w-full max-w-[1480px] px-5 py-10 sm:px-6">
          <ScrollReveal className="max-w-2xl">

            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C79B50]" />

              <span className="text-xs font-bold uppercase tracking-[2px] text-[#E6BE80]">
                Zorant Hosting Services
              </span>
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Domain & Website
              <span className="block text-[#E6BE80]">
                Hosting Solutions
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
              From finding the right domain to getting
              your website online, Zorant helps simplify
              the technical side of your digital presence.
            </p>

            <a
              href="#domain-search"
              className="mt-6 inline-flex cursor-pointer items-center gap-3 rounded-md bg-[#C79B50] px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#B38842] hover:shadow-lg"
            >
              Explore Domains
              <span aria-hidden="true">↗</span>
            </a>

          </ScrollReveal>
        </div>
      </section>

      {/* DOMAIN SEARCH */}
      <section
        id="domain-search"
        className="scroll-mt-24 bg-[#102D3D] px-5 py-10 text-white sm:px-6 md:py-12"
      >
        <div className="mx-auto max-w-[1480px]">

          <ScrollReveal className="text-center">
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#E0B66E]">
              Find Your Online Identity
            </span>

            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Find Your Perfect Domain
            </h2>

            <p className="mt-3 text-sm text-slate-300">
              Start with the name that represents
              your business.
            </p>
          </ScrollReveal>

          {/* DOMAIN INPUT */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-7 flex max-w-4xl flex-col gap-2 rounded-xl border border-white/15 bg-white/10 p-2 sm:flex-row"
          >
            <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-md bg-white">
              <span className="pl-4 text-lg text-[#C79B50]">
                ◎
              </span>

              <input
                type="text"
                value={domainName}
                onChange={(e) => {
                  setDomainName(e.target.value);
                  setError("");
                }}
                placeholder="Enter your domain name"
                ref={inputRef}
                aria-label="Domain name without extension"
                required
                className="h-12 min-w-0 flex-1 bg-white px-3 text-base text-[#112B3C] sm:text-sm outline-none placeholder:text-slate-400"
              />

              <span className="shrink-0 border-l border-slate-200 px-4 text-sm font-bold text-[#112B3C]">
                {selectedDomain}
              </span>
            </div>

            <button
              type="submit"
              className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C79B50] px-7 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#B38842] sm:shrink-0"
            >
              Search Domain
              <span aria-hidden="true">→</span>
            </button>
          </form>

          {error && (
            <p
              role="alert"
              className="mt-3 text-center text-sm text-red-300"
            >
              {error}
            </p>
          )}

          {/* DOMAIN EXTENSIONS */}
          <div className="relative mt-10">
            {/* Orbit line linking the circles on desktop */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[6%] right-[6%] top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#C79B50]/45 to-transparent lg:block"
            />

            <div className="relative mx-auto grid max-w-sm grid-cols-2 gap-x-6 gap-y-9 sm:max-w-2xl sm:grid-cols-3 sm:gap-x-10 lg:max-w-none lg:grid-cols-6 lg:gap-x-7">
              {domains.map((domain) => {
                const active =
                  selectedDomain === domain.ext;
                const [dollars, cents] = domain.price
                  .toFixed(2)
                  .split(".");

                return (
                  <button
                    type="button"
                    key={domain.ext}
                    onClick={() => pickDomain(domain.ext)}
                    aria-pressed={active}
                    aria-label={`${domain.ext}, $${domain.price.toFixed(2)} first year, renews at $${domain.renewal.toFixed(2)} per year`}
                    className={`group relative block aspect-square w-full cursor-pointer rounded-full outline-none transition-transform duration-500 focus-visible:ring-2 focus-visible:ring-[#E6BE80] focus-visible:ring-offset-4 focus-visible:ring-offset-[#102D3D] ${
                      active ? "scale-[1.06]" : "hover:-translate-y-1.5"
                    }`}
                  >
                    {/* Dashed orbit, turns when active or hovered */}
                    <span
                      aria-hidden="true"
                      className={`absolute -inset-2 rounded-full border border-dashed transition-colors duration-500 motion-reduce:animate-none ${
                        active
                          ? "animate-[spin_16s_linear_infinite] border-[#C79B50]/80"
                          : "border-white/10 group-hover:animate-[spin_16s_linear_infinite] group-hover:border-[#C79B50]/50"
                      }`}
                    />

                    {/* Gradient ring */}
                    <span
                      className={`absolute inset-0 rounded-full p-[2px] transition-all duration-500 ${
                        active
                          ? "bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] shadow-[0_0_45px_rgba(199,155,80,0.4)]"
                          : "bg-gradient-to-br from-white/25 to-white/5 group-hover:from-[#E6BE80]/80 group-hover:to-[#C79B50]/20"
                      }`}
                    >
                      {/* Face */}
                      <span
                        className={`flex h-full w-full flex-col items-center justify-center rounded-full text-center transition-colors duration-500 ${
                          active
                            ? "bg-[radial-gradient(circle_at_30%_25%,#2D5A70,#12344A_65%,#0D2838)]"
                            : "bg-[radial-gradient(circle_at_30%_25%,#1F4659,#15364A_65%,#0F2C3C)]"
                        }`}
                      >
                        <span
                          className={`font-heading text-lg font-bold leading-none tracking-tight transition-colors duration-300 min-[380px]:text-xl sm:text-2xl lg:text-[26px] ${
                            active ? "text-[#F3D19A]" : "text-white group-hover:text-[#F3D19A]"
                          }`}
                        >
                          {domain.ext}
                        </span>

                        <span className="mt-3 flex items-start font-heading leading-none text-white">
                          <span className="mt-0.5 text-xs font-semibold text-[#E6BE80]">$</span>
                          <span className="text-xl font-bold sm:text-2xl">{dollars}</span>
                          <span className="mt-0.5 text-xs font-semibold">.{cents}</span>
                        </span>

                        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[1.5px] text-slate-400 sm:text-[10px]">
                          First year*
                        </span>

                        <span className="mt-1.5 flex items-center gap-1 whitespace-nowrap text-[10px] text-slate-300 sm:mt-2.5 sm:gap-1.5 sm:text-[11px]">
                          <span className="h-1 w-1 rounded-full bg-[#C79B50]" />
                          Renews ${domain.renewal.toFixed(2)}
                        </span>
                      </span>
                    </span>

                    {domain.popular && (
                      <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#C79B50] px-3 py-1 text-[9px] font-bold uppercase tracking-[1.5px] text-white shadow-md">
                        Popular
                      </span>
                    )}

                    {active && (
                      <span className="absolute bottom-[6%] right-[6%] z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#102D3D] bg-[#C79B50] text-[11px] font-bold text-white">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-slate-300">
            Searching with
            <span className="mx-1.5 font-bold text-[#E6BE80]">{selectedDomain}</span>
            · tap a circle to change the extension
          </p>

          <p className="mt-5 text-center text-xs leading-5 text-slate-400">
            *Illustrative third-party prices in USD,
            not official Zorant rates.
            Availability and final charges are confirmed
            by the external registrar.
          </p>
        </div>
      </section>

      {/* WHAT WE HELP YOU WITH */}
      <section className="relative overflow-hidden bg-[#F8F6F1] px-5 py-8 sm:px-6 md:py-10">
        {/* Faint decorative rings */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 -top-28 h-72 w-72 rounded-full border border-dashed border-[#C79B50]/30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -right-24 h-80 w-80 rounded-full border border-[#C79B50]/20"
        />

        <div className="relative mx-auto max-w-[1480px]">

          <ScrollReveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">
                How We Can Help
              </span>

              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#112B3C] sm:text-3xl">
                What We Help You With
              </h2>

              <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-600">
                From domain configuration to website deployment,
                we help businesses manage the essentials of getting online.
              </p>
            </div>

            <a
              href="/get-a-quote"
              className="group inline-flex shrink-0 cursor-pointer items-center gap-3 self-start rounded-full border-2 border-[#C79B50] py-1.5 pl-5 pr-1.5 text-sm font-bold text-[#112B3C] transition-all duration-300 hover:bg-[#C79B50] hover:text-white md:self-auto"
            >
              Discuss Your Requirements
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C79B50] text-xs text-white transition-transform duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#B58A45]"
              >
                ↗
              </span>
            </a>
          </ScrollReveal>

          {/* SERVICE RINGS */}
          <div className="relative mt-8">
            {/* Line linking the ring centres on desktop */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-gradient-to-r from-[#C79B50]/0 via-[#C79B50]/55 to-[#C79B50]/0 lg:block"
            />

            <ol className="relative grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6">
              {services.map((service, index) => (
                <ScrollReveal
                  as="li"
                  key={service.number}
                  delay={index * 100}
                  className="group flex items-start gap-5 text-left lg:flex-col lg:items-center lg:gap-0 lg:text-center"
                >
                  <div className="relative mt-1 h-16 w-16 shrink-0 transition-transform duration-500 group-hover:-translate-y-1 lg:mt-0">
                    {/* Dashed orbit, turns on hover */}
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1.5 rounded-full border border-dashed border-[#C79B50]/40 transition-colors duration-500 group-hover:animate-[spin_16s_linear_infinite] group-hover:border-[#C79B50] motion-reduce:animate-none"
                    />

                    {/* Gold ring + dark face */}
                    <span className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px] shadow-[0_14px_30px_rgba(16,45,61,0.22)] transition-shadow duration-500 group-hover:shadow-[0_0_40px_rgba(199,155,80,0.45)]">
                      <span className="flex h-full w-full items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#2D5A70,#12344A_65%,#0D2838)] text-[#F3D19A] transition-colors duration-300 group-hover:text-white">
                        {serviceIcons[service.number]}
                      </span>
                    </span>

                    {/* Step number */}
                    <span className="absolute -right-1.5 -top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#C79B50] bg-white text-[9px] font-bold text-[#112B3C]">
                      {service.number}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#112B3C] transition-colors duration-300 group-hover:text-[#B58A45] lg:mt-4">
                      {service.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-600 lg:mx-auto lg:max-w-[260px]">
                      {service.description}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </ol>
          </div>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#112B3C] px-5 py-14 text-white sm:px-6">
        {/* Concentric rings on the right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-1/2 h-[460px] w-[460px] -translate-y-1/2 opacity-35 sm:-right-24 sm:opacity-70 lg:right-[-60px]"
        >
          <span className="absolute inset-0 rounded-full border border-dashed border-[#C79B50]/35 animate-[spin_40s_linear_infinite] motion-reduce:animate-none" />
          <span className="absolute inset-[70px] rounded-full border border-[#C79B50]/25" />
          <span className="absolute inset-[140px] rounded-full border border-dashed border-[#C79B50]/40 animate-[spin_25s_linear_infinite_reverse] motion-reduce:animate-none" />
          <span className="absolute inset-[195px] rounded-full bg-[radial-gradient(circle,rgba(199,155,80,0.55),rgba(199,155,80,0)_70%)]" />
        </div>

        <ScrollReveal className="relative mx-auto flex max-w-[1480px] flex-col items-start justify-between gap-7 md:flex-row md:items-center">

          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#C79B50]" />
              <span className="text-xs font-bold uppercase tracking-[2px] text-[#E6BE80]">
                Let's Get Started
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
              Ready to Get Your
              <span className="block text-[#E6BE80]">Website Online?</span>
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-300">
              Tell us what you need, and let's discuss
              the right solution for your business.
            </p>
          </div>

          <a
            href="/get-a-quote"
            className="group relative inline-flex shrink-0 cursor-pointer items-center gap-3 rounded-full bg-gradient-to-br from-[#E6BE80] via-[#C79B50] to-[#9E7536] py-2 pl-7 pr-2 text-sm font-semibold text-white shadow-[0_0_0_6px_rgba(199,155,80,0.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_10px_rgba(199,155,80,0.2),0_18px_40px_rgba(0,0,0,0.3)]"
          >
            Get a Hosting Quote
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#112B3C] text-[#E6BE80] transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </a>

        </ScrollReveal>
      </section>

    </div>
  );
}
