import { useEffect, useState } from "react";
import { safeNext, signUp } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import AuthLayout from "./AuthLayout";
import { FormError, PasswordField, QuoteNotice, SubmitButton, TextField } from "./AuthFields";

const params = () => new URLSearchParams(window.location.search);

const passwordProblem = (value) => {
  if (value.length < 8) return "Use at least 8 characters.";
  if (!/[a-z]/i.test(value) || !/\d/.test(value)) return "Include at least one letter and one number.";
  return "";
};

export default function SignupPage() {
  const user = useAuth();
  const next = safeNext(params().get("next"), "/my-quotes");
  const fromQuote = params().get("reason") === "quote";

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && !loading) window.location.replace(next);
  }, [user, next, loading]);

  const update = ({ target: { name, value } }) => {
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = "Enter a valid email address.";
    const problem = passwordProblem(form.password);
    if (problem) found.password = problem;
    if (!found.password && form.confirm !== form.password) found.confirm = "Passwords don't match.";

    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setLoading(true);
    try {
      await signUp(form);
      window.location.href = next;
    } catch (error) {
      setFormError(error.message);
      setLoading(false);
    }
  };

  const loginHref = `/login${window.location.search}`;

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      subtitle="It's free and takes less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <a href={loginHref} className="font-semibold text-[#B58A45] hover:underline">
            Log in →
          </a>
        </>
      }
    >
      {fromQuote && <QuoteNotice />}

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <FormError>{formError}</FormError>

        <TextField
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Your name"
          value={form.name}
          onChange={update}
          error={errors.name}
        />

        <TextField
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={form.email}
          onChange={update}
          error={errors.email}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <PasswordField
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={update}
            error={errors.password}
            hint="Letters and numbers, 8+ characters."
          />
          <PasswordField
            label="Confirm password"
            name="confirm"
            autoComplete="new-password"
            placeholder="Repeat password"
            value={form.confirm}
            onChange={update}
            error={errors.confirm}
          />
        </div>

        <SubmitButton loading={loading} loadingText="Creating account…">
          Create account
        </SubmitButton>

        <p className="text-center text-xs leading-5 text-slate-500">
          Demo mode: accounts are saved only in this browser.
        </p>
      </form>
    </AuthLayout>
  );
}
