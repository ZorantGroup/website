import { useState } from "react";
import { request } from "../../lib/api";
import AuthLayout from "./AuthLayout";
import { FormError, SubmitButton, TextField } from "./AuthFields";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async (event) => { event.preventDefault(); setLoading(true); setError(""); try { await request("POST", "/auth/password/forgot", { email }); setSent(true); } catch (e) { setError(e.message); } finally { setLoading(false); } };
  return <AuthLayout eyebrow="Account security" title="Reset your password" subtitle="Enter your email and we’ll send a reset link." footer={<a href="/login" className="font-semibold text-[#B58A45] hover:underline">Back to login</a>}>
    {sent ? <p className="rounded-lg bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">If an account exists for this email, a reset link has been sent.</p> : <form onSubmit={submit} className="space-y-3"><FormError>{error}</FormError><TextField label="Email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /><SubmitButton loading={loading}>Send reset link</SubmitButton></form>}
  </AuthLayout>;
}
