import { useEffect, useState } from "react";
import { isAdmin, loginUrl, updateProfile } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import ClientPortalLayout from "./ClientPortalLayout";

const fields = [
  ["name", "Full name", "text"],
  ["email", "Email address", "email"],
  ["phone", "Phone number", "tel"],
  ["company", "Company name", "text"],
  ["jobTitle", "Job title", "text"],
  ["website", "Company website", "url"],
  ["address", "Address", "text"],
];

export default function ProfilePage() {
  const user = useAuth();
  const [form, setForm] = useState({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Client pages are private; admins use the separate admin portal instead.
    if (!user) window.location.replace(loginUrl("/profile"));
    else if (isAdmin(user)) window.location.replace("/admin");
  }, [user]);

  if (!user || isAdmin(user)) return null;

  const update = (event) => {
    setSaved(false);
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaved(false);
    setError("");
    try {
      await updateProfile(form);
      setSaved(true);
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  return (
    <ClientPortalLayout title="Profile & Company" eyebrow="Your account">
      <div className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_14px_35px_rgba(16,45,61,0.05)] sm:p-7">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px]">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-lg font-bold text-[#F3D19A]">
                {user.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}
              </span>
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold">Personal and company details</h2>
              <p className="mt-1 text-sm text-slate-500">Keep your information ready for future quote requests.</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {fields.map(([name, label, type]) => (
              <label key={name} className={name === "address" ? "sm:col-span-2" : ""}>
                <span className="mb-1.5 block text-sm font-semibold text-[#112B3C]">{label}</span>
                <input name={name} type={type} value={form[name] ?? user[name] ?? ""} onChange={update} readOnly={name === "email"} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-base text-[#112B3C] outline-none transition placeholder:text-slate-400 focus:border-[#C79B50] focus:ring-2 focus:ring-[#C79B50]/15 read-only:bg-slate-50" placeholder={name === "phone" ? "+91 98765 43210" : ""} />
              </label>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#C79B50] px-5 text-sm font-semibold text-white transition hover:bg-[#B38842]">Save changes</button>
            {saved && <p role="status" className="text-sm font-semibold text-emerald-700">Profile updated.</p>}
            {error && <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p>}
          </div>
        </form>

        <aside className="h-fit rounded-xl border border-[#E7DDCC] bg-[#FBF8F2] p-5">
          <h2 className="font-heading text-base font-bold">Why keep this updated?</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            <li>• New quote forms can be completed faster.</li>
            <li>• Our team knows the right person and company context.</li>
            <li>• Your profile stays consistent across requests.</li>
          </ul>
          <p className="mt-5 border-t border-[#E7DDCC] pt-4 text-xs leading-5 text-slate-500">Email changes are currently locked to protect account access.</p>
        </aside>
      </div>
    </ClientPortalLayout>
  );
}
