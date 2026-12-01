import { useEffect, useState } from "react";
import { services as serviceData } from "../data/content";
import { getCurrentUser, loginUrl, saveQuote } from "../lib/auth";
import useAuth from "../lib/useAuth";
import ScrollReveal from "./ScrollReveal";
import ClientPortalLayout from "./auth/ClientPortalLayout";

// Unsent form is kept here while the visitor logs in / signs up.
const DRAFT_KEY = "zorant_quote_draft";

const readDraft = () => {
  // Keep the form details while the visitor goes to login or signup.
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || null;
  } catch {
    return null;
  }
};

const saveDraft = (form) => {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  } catch {
    // ignore: the visitor will just retype
  }
};

const clearDraft = () => {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
};

const EMAIL = "info@zoranttechnology.com";
const PHONE = "+91 9007003794";
const PHONE_HREF = `tel:${PHONE.replace(/\s/g, "")}`;
const services = serviceData.map((s) => s.title);
const budgets = ["Not decided yet", "Under ₹50,000", "₹50,000–₹1,00,000", "₹1,00,000–₹3,00,000", "Above ₹3,00,000"];

const getInitialForm = () => {
  const requested = new URLSearchParams(window.location.search).get("service");
  const draft = readDraft() || {};
  const user = getCurrentUser();
  return {
    name: "",
    email: "",
    phone: "",
    company: "",
    budget: "",
    description: "",
    ...draft,
    service: services.includes(requested) ? requested : services.includes(draft.service) ? draft.service : "",
    // Fill name/email from the account when the form doesn't have them yet.
    ...(user && !draft.name ? { name: user.name } : {}),
    ...(user && !draft.email ? { email: user.email } : {}),
  };
};

const validate = (form) => {
  // Show quick errors here; the backend checks these fields again before saving.
  const errors = {};
  if (!form.name.trim()) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Please enter a valid email address.";
  const digits = form.phone.replace(/\D/g, "").length;
  if (!/^\+?[\d\s()-]+$/.test(form.phone.trim()) || digits < 7 || digits > 15) errors.phone = "Please enter a valid phone number.";
  if (!form.service) errors.service = "Please select a service.";
  if (!form.description.trim()) errors.description = "Please describe your project.";
  return errors;
};

const fieldClass = (hasError) =>
  `mt-2 w-full rounded-md border bg-white px-4 py-3 text-sm font-normal text-[#112B3C] outline-none transition placeholder:text-slate-400 focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
      : "border-slate-300 focus:border-[#C79B50] focus:ring-[#C79B50]/20"
  }`;

function Field({ label, name, required, error, children }) {
  return (
    <label className="block text-sm font-semibold">
      {label} {required && <span className="text-[#B58A45]" aria-hidden="true">*</span>}
      {children}
      {error && <span id={`${name}-error`} className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

const cardClass = "rounded-xl border border-slate-200 bg-[#FAFAF8] p-5 shadow-[0_18px_50px_rgba(16,45,61,0.08)] sm:p-8";
const linkClass = "font-semibold text-[#B58A45] hover:underline";

export default function GetQuotePage() {
  const [form, setForm] = useState(getInitialForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const user = useAuth();

  useEffect(() => {
    if (!user) window.location.replace(loginUrl("/get-a-quote", "&reason=quote"));
  }, [user]);

  if (!user) return null;

  const updateField = ({ target: { name, value } }) => {
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const fieldProps = (name) => ({
    name,
    id: name,
    value: form[name],
    onChange: updateField,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: fieldClass(errors[name]),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    setSaveError("");
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    // Account required: keep the form and send the visitor to log in / sign up.
    if (!user) {
      saveDraft(form);
      window.location.href = loginUrl("/get-a-quote", "&reason=quote");
      return;
    }

    setSaving(true);
    let entry;
    try {
      entry = await saveQuote({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        service: form.service,
        budget: form.budget,
        description: form.description.trim(),
      });
    } catch (error) {
      setSaveError(error.message);
      setSaving(false);
      return;
    }
    setSaving(false);
    clearDraft();

    setSubmitted(entry);
  };

  const content = (
    <div className={`${user ? "bg-transparent" : "bg-white"} text-[#112B3C]`}>
      {!user && <section className="relative flex min-h-[230px] items-center overflow-hidden bg-[#112B3C] sm:min-h-[260px]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2635] via-[#112B3C]/95 to-[#173D50]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(199,155,80,0.22),transparent_34%)]" />
        <ScrollReveal className="relative mx-auto w-full max-w-[1480px] px-6 py-10 lg:px-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-0.5 w-8 bg-[#C79B50]" />
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#E2BD7A]">Let's Discuss Your Project</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">Get a Quote</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">
            Tell us what you are planning. We will help you explore a practical technology solution for your business.
          </p>
          <nav aria-label="Breadcrumb" className="mt-5 flex items-center gap-3 text-sm text-slate-200">
            <a href="/" className="transition hover:text-[#E2BD7A]">Home</a>
            <span aria-hidden="true" className="text-[#C79B50]">/</span>
            <span aria-current="page">Get a Quote</span>
          </nav>
        </ScrollReveal>
      </section>}

      <section className={`${user ? "px-0 py-5 sm:px-2 md:py-7" : "px-5 py-12 sm:px-6 md:py-16"}`}>
        <div className={`mx-auto grid gap-8 ${user ? "max-w-4xl" : "max-w-[1480px] lg:grid-cols-[0.72fr_1.28fr] lg:gap-16"}`}>
          <ScrollReveal className={user ? "hidden" : ""}>
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">Project Enquiry</span>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Tell us about your requirements.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Share a few details about your project and the service you need. You'll need a free Zorant account to submit, so you can track your request in My Quotes.
            </p>
            <div className="mt-7 border-l-2 border-[#C79B50] pl-5 text-sm leading-7 text-slate-600">
              <p className="font-semibold text-[#112B3C]">Prefer direct contact?</p>
              <a href={`mailto:${EMAIL}`} className={linkClass}>{EMAIL}</a>
              <br />
              <a href={PHONE_HREF} className={linkClass}>{PHONE}</a>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={100} className={user ? "w-full" : ""}>
            {submitted ? (
              <div role="status" className={cardClass}>
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Request {submitted.id} saved
                </span>
                <h3 className="mt-3 text-2xl font-bold">Thanks, your request is in My Quotes</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Your email app should also have opened with the details filled in. Press <strong>Send</strong> there so our team receives it.
                  If nothing opened, email us at <a href={`mailto:${EMAIL}`} className={linkClass}>{EMAIL}</a> or call{" "}
                  <a href={PHONE_HREF} className={linkClass}>{PHONE}</a>.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="/my-quotes" className="rounded-md bg-[#C79B50] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B38842]">
                    View My Quotes
                  </a>
                  <button type="button" onClick={() => setSubmitted(null)} className="rounded-md border border-[#112B3C] px-5 py-2.5 text-sm font-semibold transition hover:bg-[#112B3C] hover:text-white">
                    Send another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className={`${cardClass} ${user ? "bg-white p-5 shadow-[0_12px_30px_rgba(16,45,61,0.05)] sm:p-8" : ""}`}>
                {user && (
                  <div className="mb-6 border-b border-slate-100 pb-5">
                    <span className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">Project enquiry</span>
                    <h2 className="mt-2 font-heading text-2xl font-bold text-[#112B3C] sm:text-3xl">Tell us about your project</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Share a few details and our team will review your request.</p>
                  </div>
                )}
                {/* ACCOUNT STATUS */}
                {!user && (
                  <div className="mb-5 flex flex-col gap-3 rounded-lg border border-[#E8DCC8] bg-[#FAF6EE] px-4 py-3 text-sm text-[#6B5432] sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      <strong className="font-semibold text-[#112B3C]">Account required.</strong> You can fill this in now and log in when you submit.
                    </span>
                    <span className="flex shrink-0 gap-3 text-xs font-semibold">
                      <a href={loginUrl("/get-a-quote")} onClick={() => saveDraft(form)} className="text-[#B58A45] hover:underline">Log in</a>
                      <a href={`/signup?next=${encodeURIComponent("/get-a-quote")}`} onClick={() => saveDraft(form)} className="text-[#B58A45] hover:underline">Sign up</a>
                    </span>
                  </div>
                )}

                {user && <p className="mb-4 text-sm font-bold text-[#112B3C]">Your details</p>}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Name" name="name" required error={errors.name}>
                    <input {...fieldProps("name")} required autoComplete="name" placeholder="Your name" />
                  </Field>
                  <Field label="Email" name="email" required error={errors.email}>
                    <input {...fieldProps("email")} type="email" required autoComplete="email" placeholder="you@company.com" />
                  </Field>
                  <Field label="Phone" name="phone" required error={errors.phone}>
                    <input {...fieldProps("phone")} type="tel" required autoComplete="tel" placeholder="+91 90000 00000" />
                  </Field>
                  <Field label="Company" name="company">
                    <input {...fieldProps("company")} autoComplete="organization" placeholder="Company name" />
                  </Field>
                  <Field label="Service" name="service" required error={errors.service}>
                    <select {...fieldProps("service")} required>
                      <option value="">Select a service</option>
                      {services.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="Budget" name="budget">
                    <select {...fieldProps("budget")}>
                      <option value="">Select a range</option>
                      {budgets.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </Field>
                </div>
                <div className="mt-5">
                  <Field label="Project Description" name="description" required error={errors.description}>
                    <textarea
                      {...fieldProps("description")}
                      className={`${fieldClass(errors.description)} resize-y`}
                      required
                      rows="5"
                      maxLength={2000}
                      placeholder="Briefly describe your goals, requirements, and expected timeline."
                    />
                  </Field>
                </div>
                {saveError && (
                  <p role="alert" className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{saveError}</p>
                )}
                <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                  <p className="max-w-sm text-xs leading-5 text-slate-500">
                    <span className="text-[#B58A45]">*</span> Required fields.{" "}
                    {user ? `Your request is saved to My Quotes and a pre-filled email to ${EMAIL} opens.` : "You'll be asked to log in or sign up. Your details are kept."}
                  </p>
                  <button type="submit" disabled={saving} className="inline-flex shrink-0 items-center gap-3 rounded-md bg-[#C79B50] px-7 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B38842] hover:shadow-md disabled:cursor-wait disabled:opacity-70">
                    {saving ? "Submitting…" : user ? "Submit Quote Request" : "Log in & Submit"} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            )}
          </ScrollReveal>
        </div>
      </section>
    </div>
  );

  return user ? (
    <ClientPortalLayout
      eyebrow="Client portal"
      title="New Quote Request"
      contentClassName="max-w-4xl mx-auto"
      action={<a href="/my-quotes" className="self-end mb-0.5 inline-flex min-h-11 items-center rounded-md border border-[#112B3C] px-5 text-sm font-semibold text-[#112B3C] transition hover:bg-[#112B3C] hover:text-white">View My Quotes</a>}
    >
      {content}
    </ClientPortalLayout>
  ) : content;
}
