import ScrollReveal from "./ScrollReveal";

const faqs = [
  ["How long does a quote take?", "Our team usually reviews a request within one to two business days."],
  ["Where can I see replies?", "Open My Quotes to see the latest reply and the conversation connected to your request."],
  ["How do I contact the team?", "You can email or call the Zorant team using the contact details provided above."],
];

export default function ContactPage() {
  const openAssistant = () => window.dispatchEvent(new Event("zorant-open-chat"));

  return (
    <div className="bg-[#F8F6F1] text-[#112B3C]">
      <section className="px-5 py-10 sm:px-6 md:py-12">
        <div className="mx-auto max-w-[1480px]"><span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">Contact Zorant</span><h1 className="mt-3 font-heading text-4xl font-bold sm:text-5xl">Let’s talk about your project.</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Have a question about our services, a quote, or your next project? Our team is ready to help.</p></div>
      </section>
      <section className="px-5 pb-12 sm:px-6 md:pb-16"><div className="mx-auto max-w-[1480px]">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-xl border border-[#E7DDCC] bg-[#112B3C] p-6 text-white shadow-[0_14px_35px_rgba(16,45,61,0.12)] sm:p-8"><span className="text-xs font-bold uppercase tracking-[1.8px] text-[#E2BD7A]">Need a quick answer?</span><h2 className="mt-2 font-heading text-2xl font-bold">Chat with the Zorant Assistant</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">Ask about services, pricing, hosting, quote requests, or how to reach our team.</p><button type="button" onClick={openAssistant} className="mt-5 inline-flex min-h-11 items-center rounded-md bg-[#C79B50] px-5 text-sm font-semibold text-white transition hover:bg-[#B38842]">Start a conversation</button></section>
          <aside className="rounded-xl border border-[#E7DDCC] bg-[#FBF8F2] p-5"><h2 className="font-heading text-lg font-bold">Contact Zorant</h2><p className="mt-2 text-sm leading-6 text-slate-600">Need help with a quote or project? Our team is ready to help.</p><a href="mailto:info@zoranttechnology.com" className="mt-5 block text-sm font-semibold text-[#B58A45] hover:underline">info@zoranttechnology.com</a><a href="tel:+919007003794" className="mt-2 block text-sm font-semibold text-[#B58A45] hover:underline">+91 9007003794</a></aside>
        </div>
        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_14px_35px_rgba(16,45,61,0.05)] sm:p-7"><h2 className="font-heading text-xl font-bold">Frequently asked questions</h2><div className="mt-5 divide-y divide-slate-100">{faqs.map(([question, answer]) => <details key={question} name="public-contact-faq" className="group py-4 first:pt-0 last:pb-0"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 pr-1 text-sm font-semibold text-[#112B3C] group-open:text-[#B58A45]"><span>{question}</span><span aria-hidden="true" className="text-xl font-normal leading-none text-[#B58A45] transition-transform group-open:rotate-45">+</span></summary><p className="mt-2 text-sm leading-6 text-slate-600">{answer}</p></details>)}</div></section>
        <ScrollReveal className="mt-5 rounded-xl border border-[#E7DDCC] bg-[#FBF8F2] p-6 sm:p-8"><h2 className="font-heading text-2xl font-bold">Ready to start?</h2><p className="mt-2 text-sm leading-6 text-slate-600">Create an account first, then send us your requirements through the client quote form.</p><a href="/get-a-quote" className="mt-5 inline-flex min-h-11 items-center rounded-md bg-[#C79B50] px-5 text-sm font-semibold text-white transition hover:bg-[#B38842]">Start your project →</a></ScrollReveal>
      </div></section>
    </div>
  );
}
