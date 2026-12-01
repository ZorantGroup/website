import { useEffect, useState } from "react";
import { isAdmin, resendCode, safeNext, verifyEmail } from "../../lib/auth";
import AuthLayout from "./AuthLayout";
import { FormError, SubmitButton, TextField } from "./AuthFields";

const RESEND_WAIT = 60; // seconds before "Send a new code" can be used again

export default function VerifyEmailPage() {
  const params = new URLSearchParams(window.location.search);
  const email = (params.get("email") || "").trim().toLowerCase();
  const next = safeNext(params.get("next"), "/my-quotes");

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(RESEND_WAIT);

  useEffect(() => {
    if (!email) window.location.replace("/signup");
  }, [email]);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const submit = async (event) => {
    event.preventDefault();
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      setError("Enter the 6-digit code from the email.");
      return;
    }
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const user = await verifyEmail({ email, code: digits });
      window.location.href = isAdmin(user) ? "/admin" : next;
    } catch (e) {
      if (e.code === "already_verified") {
        window.location.href = `/login?next=${encodeURIComponent(next)}`;
        return;
      }
      setError(e.message);
      setLoading(false);
    }
  };

  const resend = async () => {
    setError("");
    setNotice("");
    try {
      await resendCode(email);
      setNotice(`A new code has been sent to ${email}. The previous code no longer works.`);
      setWait(RESEND_WAIT);
    } catch (e) {
      setError(e.message);
    }
  };

  if (!email) return null;

  return (
    <AuthLayout
      eyebrow="One last step"
      title="Verify your email"
      subtitle={`We sent a 6-digit code to ${email}. It expires in 10 minutes.`}
      footer={
        <>
          Wrong email?{" "}
          <a href={`/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-[#B58A45] hover:underline">
            Sign up again →
          </a>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-3">
        <FormError>{error}</FormError>
        {notice && (
          <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </p>
        )}
        <TextField
          label="Verification code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          hint="Check your spam folder if you don't see it."
        />
        <SubmitButton loading={loading} loadingText="Verifying…">
          Verify and continue
        </SubmitButton>
        <p className="text-center text-sm text-slate-600">
          Didn't get it?{" "}
          {wait > 0 ? (
            <span className="text-slate-400">Send a new code in {wait}s</span>
          ) : (
            <button type="button" onClick={resend} className="font-semibold text-[#B58A45] hover:underline">
              Send a new code
            </button>
          )}
        </p>
      </form>
    </AuthLayout>
  );
}
