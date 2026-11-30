import { useState } from "react";
import { request } from "../../lib/api";
import AuthLayout from "./AuthLayout";
import { FormError, PasswordField, SubmitButton } from "./AuthFields";

export default function ResetPasswordPage() {
  const params = new URLSearchParams(window.location.search);
  const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState(""); const [error, setError] = useState(""); const [done, setDone] = useState(false); const [loading, setLoading] = useState(false);
  const submit = async (event) => { event.preventDefault(); if (password !== confirm) { setError("Passwords do not match."); return; } setLoading(true); setError(""); try { await request("POST", "/auth/password/reset", { uid: params.get("uid"), token: params.get("token"), password }); setDone(true); } catch (e) { setError(e.message); } finally { setLoading(false); } };
  return <AuthLayout eyebrow="Account security" title="Choose a new password" subtitle="Use at least 8 characters." footer={<a href="/login" className="font-semibold text-[#B58A45] hover:underline">Back to login</a>}>
    {done ? <p className="rounded-lg bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">Your password has been reset. <a href="/login" className="font-semibold underline">Log in</a>.</p> : <form onSubmit={submit} className="space-y-3"><FormError>{error}</FormError><PasswordField label="New password" name="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /><PasswordField label="Confirm password" name="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /><SubmitButton loading={loading}>Reset password</SubmitButton></form>}
  </AuthLayout>;
}
