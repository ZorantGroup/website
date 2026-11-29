import ScrollReveal from "./ScrollReveal";
import "./home.css";

const iconPaths = [
  <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 4v16M14 13h3M14 17h3"/></>,
  <><path d="M3 5h2l2.2 9.2a2 2 0 0 0 2 1.5h7.6a2 2 0 0 0 2-1.6L20 8H7"/><circle cx="10" cy="20" r="1"/><circle cx="17" cy="20" r="1"/></>,
  <><path d="m3 10 9-5 9 5-9 5-9-5Z"/><path d="M7 12.2V17c3 2.3 7 2.3 10 0v-4.8M21 10v6"/></>,
  <><path d="M4 19V5M4 19h16"/><path d="m7 15 4-4 3 2 5-6"/><path d="M15 7h4v4"/><circle cx="11" cy="11" r="1"/></>,
  <><path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/></>,
  <><path d="M7 18h10a4 4 0 0 0 .7-7.9A6 6 0 0 0 6.2 9 4.5 4.5 0 0 0 7 18Z"/><path d="M9 14h6"/></>,
];

export function ServiceIcon({ index }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[index]}</svg>;
}

/* Icons for each audience */
const audienceIcons = {
  school: <><path d="m3 10 9-5 9 5-9 5-9-5Z"/><path d="M7 12.2V17c3 2.3 7 2.3 10 0v-4.8M21 10v6"/></>,
  store: <><path d="M4 9h16l-1-4H5L4 9Z"/><path d="M5 9v10h14V9M9 19v-5h6v5"/></>,
  business: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/></>,
  startup: <><path d="M5 19c1-4 3-6 7-7 1-4 4-7 8-8-1 4-4 7-8 8"/><path d="M9 15l-4 4M12 12l-3-3"/></>,
};

const audiences = [
  {
    key: "school",
    title: "Schools & Colleges",
    problem: "Fees, attendance and parent updates in one place, without registers and spreadsheets.",
    setup: ["School Management System", "School website", "Hosting"],
    service: "School Management Systems",
  },
  {
    key: "store",
    title: "Shops & Online Stores",
    problem: "Sell online and keep your stock, orders and billing in sync.",
    setup: ["E-commerce store", "Inventory & billing", "Digital marketing"],
    service: "E-commerce Solutions",
  },
  {
    key: "business",
    title: "Growing Businesses",
    problem: "Move daily work out of spreadsheets into one system your whole team uses.",
    setup: ["ERP system", "Business website", "Hosting & support"],
    service: "ERP Solutions",
  },
  {
    key: "startup",
    title: "Startups & New Brands",
    problem: "Get a professional presence online quickly and start reaching customers.",
    setup: ["Website", "Domain & hosting", "Social & search marketing"],
    service: "Web Design & Development",
  },
];

export default function Services() {
  return (
    <section className="zh-services" id="who-we-help" aria-labelledby="who-title">
      <div className="container">
        <ScrollReveal className="zh-section-head">
          <h2 id="who-title">Built for the way you work</h2>
          <p>Pick what sounds like you. We put the right pieces together, so you don't have to.</p>
        </ScrollReveal>

        <div className="zh-who-help-grid">
          {audiences.map((a, index) => (
            <ScrollReveal as="article" className="zh-who-card" delay={(index % 4) * 80} key={a.key}>
              <div className="zh-who-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{audienceIcons[a.key]}</svg>
              </div>
              <h3>{a.title}</h3>
              <p>{a.problem}</p>
              <span className="zh-who-label">What we set up</span>
              <ul>
                {a.setup.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <a href={`/get-a-quote?service=${encodeURIComponent(a.service)}`}>
                Talk to us <span aria-hidden="true">→</span>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
