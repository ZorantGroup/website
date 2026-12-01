import ScrollReveal from "./ScrollReveal";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaEnvelope,
  FaPhoneAlt,
} from "react-icons/fa";

const footerServices = [
  { name: "ERP Solutions", href: "/#services" },
  { name: "E-commerce Solutions", href: "/#services" },
  { name: "School Management Systems", href: "/#services" },
  { name: "Digital Marketing", href: "/#services" },
  { name: "Web Design & Development", href: "/#services" },
  { name: "Hosting Services", href: "/hosting-services" },
];

const footerLinks = [
  { name: "Home", href: "/#home" },
  { name: "About Us", href: "/about" },
  { name: "Our Services", href: "/#services" },
  { name: "Contact Us", href: "/contact" },
  { name: "Careers", href: "/careers" },
];

const MAP_QUERY = encodeURIComponent("32/3/J Gariahat Road, Kolkata 700031");

const socialLinks = [
  { name: "Facebook", href: "#", Icon: FaFacebookF },
  { name: "Instagram", href: "#", Icon: FaInstagram },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/zorant-technology/about/?viewAsMember=true", Icon: FaLinkedinIn },
];

function ColumnHeading({ children }) {
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[1.5px] text-white">
      <span className="h-0.5 w-5 bg-[#C79B50]" />
      {children}
    </h3>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#102D3D] text-[#B8C7D0]">
      <div className="mx-auto grid max-w-[1480px] grid-cols-2 gap-x-6 gap-y-7 px-5 py-8 sm:px-6 lg:grid-cols-[1.2fr_0.7fr_1.1fr_1fr] lg:gap-10 lg:px-4">
        {/* BRAND */}
        <ScrollReveal className="col-span-2 sm:col-span-1">
          <a
            href="/#home"
            aria-label="Zorant Technology home"
            className="font-brand inline-block text-xl font-bold tracking-wide text-white transition-colors hover:text-[#E6BE80]"
          >
            ZORANT
            <span className="block text-[10px] font-semibold tracking-[3px] text-[#C79B50]">
              TECHNOLOGY
            </span>
          </a>

          <p className="mt-3 max-w-xs text-sm leading-6">
            A part of Zorant Group Private Limited. We provide practical
            software, web, hosting, and digital solutions for growing
            businesses.
          </p>

          {/* SOCIAL MEDIA ICONS */}
          <div className="mt-4 flex items-center gap-2.5">
            {socialLinks.map(({ name, href, Icon }) => (
              <a
                key={name}
                href={href}
                onClick={(e) => {
                  if (href === "#") e.preventDefault();
                }}
                target={href === "#" ? undefined : "_blank"}
                rel={href === "#" ? undefined : "noopener noreferrer"}
                aria-label={name}
                title={name}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C79B50] hover:bg-[#C79B50] hover:shadow-lg"
              >
                <Icon size={13} />
              </a>
            ))}
          </div>
        </ScrollReveal>

        {/* QUICK LINKS */}
        <ScrollReveal delay={80}>
          <ColumnHeading>Explore</ColumnHeading>

          <nav
            aria-label="Footer navigation"
            className="mt-3 flex flex-col gap-1.5"
          >
            {footerLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="w-fit py-0.5 text-sm transition-colors hover:text-[#C79B50]"
              >
                {link.name}
              </a>
            ))}
          </nav>
        </ScrollReveal>

        {/* SERVICES */}
        <ScrollReveal delay={160}>
          <ColumnHeading>Our Services</ColumnHeading>

          <ul className="mt-3 space-y-1.5">
            {footerServices.map((service) => (
              <li key={service.name}>
                <a
                  href={service.href}
                  className="inline-block py-0.5 text-sm leading-5 transition-colors hover:text-[#C79B50]"
                >
                  {service.name}
                </a>
              </li>
            ))}
          </ul>
        </ScrollReveal>

        {/* CONTACT DETAILS */}
        <ScrollReveal delay={240} className="col-span-2 sm:col-span-1">
          <ColumnHeading>Get in Touch</ColumnHeading>

          <ul className="mt-3 space-y-2.5 text-sm leading-5">
            <li className="flex gap-3">
              <FaMapMarkerAlt
                className="mt-0.5 shrink-0 text-[#C79B50]"
                aria-hidden="true"
              />
              <span>
                <span className="sr-only">Office: </span>
                32/3/J Gariahat Road, South Kolkata – 700031
              </span>
            </li>

            <li className="flex gap-3">
              <FaEnvelope
                className="mt-0.5 shrink-0 text-[#C79B50]"
                aria-hidden="true"
              />
              <a
                href="mailto:info@zoranttechnology.com"
                className="break-all transition-colors hover:text-white"
              >
                <span className="sr-only">Email: </span>
                info@zoranttechnology.com
              </a>
            </li>

            <li className="flex gap-3">
              <FaPhoneAlt
                className="mt-0.5 shrink-0 text-[#C79B50]"
                aria-hidden="true"
              />
              <a
                href="tel:+919007003794"
                className="transition-colors hover:text-white"
              >
                <span className="sr-only">Phone: </span>
                +91 9007003794
              </a>
            </li>
          </ul>

          {/* MAP LOCATION */}
          <div className="relative mt-4 overflow-hidden rounded-lg bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[1.5px]">
            <div className="relative h-28 overflow-hidden rounded-[7px] bg-[#0E3041]">
              <iframe
                title="Zorant office location on Google Maps"
                src={`https://www.google.com/maps?q=${MAP_QUERY}&z=16&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 grayscale-[35%] transition duration-300 hover:grayscale-0"
              />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#102D3D]/90 px-2.5 py-1 text-[11px] font-semibold text-[#F3D19A] shadow-md backdrop-blur transition hover:bg-[#C79B50] hover:text-white"
              >
                <FaMapMarkerAlt size={10} aria-hidden="true" />
                Open in Google Maps
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-3 px-5 py-3 sm:px-6 lg:px-4">
          <p className="text-xs text-[#9FB0BC]">
            © {new Date().getFullYear()} Zorant Group Private Limited. All
            rights reserved.
          </p>

          <button
            type="button"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            aria-label="Back to top"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/20 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C79B50] hover:bg-[#C79B50]"
          >
            ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
