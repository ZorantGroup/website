import { useEffect, useState } from "react";
import { DEMO_ACCOUNT, DEMO_ADMIN, isAdmin, safeNext, signIn } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import AuthLayout from "./AuthLayout";
import { FormError, PasswordField, QuoteNotice, SubmitButton, TextField } from "./AuthFields";

const params = () => new URLSearchParams(window.location.search);

export default function LoginPage() {
  const user = useAuth();
  const requestedNext = params().get("next");
  // Admins go to the admin portal unless a specific page was requested.
  // Admins always enter through the admin portal. Client return paths never
  // override this role-based destination.
  const nextFor = (account) => isAdmin(account) ? "/admin" : safeNext(requestedNext, "/my-quotes");
  const fromQuote = params().get("reason") === "quote";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);

  // Already logged in? Go straight on.
  useEffect(() => {
    if (user) window.location.replace(nextFor(user));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setLoading(true);
    try {
      const account = await signIn({ email, password });
      window.location.href = nextFor(account);
    } catch (error) {
      setFormError(error.message);
      setLoading(false);
    }
  };

  const fillDemo = (account = DEMO_ACCOUNT) => {
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    setFormError("");
  };

  const signupHref = `/signup${window.location.search}`;

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Log in to your account"
      subtitle="Access your quote requests and send new ones."
      footer={
        <>
          New to Zorant?{" "}
          <a href={signupHref} className="font-semibold text-[#B58A45] hover:underline">
            Create a free account →
          </a>
        </>
      }
    >
      {fromQuote && <QuoteNotice />}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormError>{formError}</FormError>

        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <div>
          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <div className="mt-2 text-right">
            <button
              type="button"
              onClick={() => setShowReset((v) => !v)}
              className="text-xs font-semibold text-[#B58A45] hover:underline"
              aria-expanded={showReset}
            >
              Forgot password?
            </button>
          </div>
          {showReset && (
            <p className="mt-1 rounded-md bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
              Password reset by email will be available when the live account system is connected. For now, use the demo account below or create a new account.
            </p>
          )}
        </div>

        <SubmitButton loading={loading} loadingText="Logging in…">
          Log in
        </SubmitButton>
      </form>

      {/* DEMO ACCOUNT */}
      <div className="mt-5 divide-y divide-dashed divide-[#C79B50]/40 rounded-lg border border-dashed border-[#C79B50]/60 bg-[#FAF6EE]/60 px-4">
        {[
          ["Demo account", DEMO_ACCOUNT, "Use demo account"],
          ["Demo admin", DEMO_ADMIN, "Use demo admin"],
        ].map(([label, account, button]) => (
          <div key={account.email} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="text-xs leading-5 text-slate-600">
              <p className="font-bold uppercase tracking-[1.5px] text-[#B58A45]">{label}</p>
              <p>
                <span className="font-semibold text-[#112B3C]">{account.email}</span> · {account.password}
              </p>
            </div>
            <button
              type="button"
              onClick={() => fillDemo(account)}
              className="rounded-full border-2 border-[#C79B50] px-4 py-1.5 text-xs font-bold text-[#112B3C] transition hover:bg-[#C79B50] hover:text-white"
            >
              {button}
            </button>
          </div>
        ))}
      </div>
    </AuthLayout>
  );
}
