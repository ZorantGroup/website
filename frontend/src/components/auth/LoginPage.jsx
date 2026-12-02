import { useCallback, useEffect, useState } from "react";
import { isAdmin, safeNext, signIn, verifyUrl } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import AuthLayout from "./AuthLayout";
import { FormError, PasswordField, QuoteNotice, SubmitButton, TextField } from "./AuthFields";

const params = () => new URLSearchParams(window.location.search);

export default function LoginPage() {
  const user = useAuth();
  const requestedNext = params().get("next");
  const fromQuote = params().get("reason") === "quote";
  const nextFor = useCallback((account) => isAdmin(account) ? "/admin" : safeNext(requestedNext, "/my-quotes"), [requestedNext]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (user) window.location.replace(nextFor(user)); }, [user, nextFor]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    setErrors(found); setFormError("");
    if (Object.keys(found).length) return;
    setLoading(true);
    try { const account = await signIn({ email, password }); window.location.href = nextFor(account); }
    catch (error) {
      if (error.code === "email_not_verified") { window.location.href = verifyUrl(email, safeNext(requestedNext, "/my-quotes")); return; }
      setFormError(error.message); setLoading(false);
    }
  };


  return (
    <AuthLayout eyebrow="Welcome back" title="Log in to your account" subtitle="Access your quote requests and send new ones." footer={<><span>New to Zorant? </span><a href={`/signup${window.location.search}`} className="font-semibold text-[#B58A45] hover:underline">Create a free account →</a></>}>
      {fromQuote && <QuoteNotice />}
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <FormError>{formError}</FormError>
        <TextField label="Email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <div>
          <PasswordField label="Password" name="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          <div className="mt-2 text-right"><a href="/forgot-password" className="text-xs font-semibold text-[#B58A45] hover:underline">Forgot password?</a></div>
        </div>
        <SubmitButton loading={loading} loadingText="Logging in…">Log in</SubmitButton>
      </form>
    </AuthLayout>
  );
}
