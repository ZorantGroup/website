import { useState } from "react";

const inputClass = (hasError) =>
  `mt-1.5 h-12 w-full rounded-md border bg-white px-4 text-base font-normal text-[#112B3C] outline-none transition placeholder:text-slate-400 focus:ring-2 sm:text-sm ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
      : "border-slate-300 focus:border-[#C79B50] focus:ring-[#C79B50]/20"
  }`;

export function TextField({ label, name, error, hint, ...props }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-[#112B3C]">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        className={inputClass(error)}
        {...props}
      />
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : (
        hint && <p id={`${name}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export function PasswordField({ label, name, error, hint, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-[#112B3C]">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
          className={`${inputClass(error)} pr-16`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 mt-[3px] -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-[#B58A45] transition hover:bg-[#FAF6EE]"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : (
        hint && <p id={`${name}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {children}
    </div>
  );
}

export function SubmitButton({ loading, children, loadingText = "Please wait…" }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C79B50] text-sm font-semibold text-white transition-all duration-300 hover:bg-[#B38842] hover:shadow-md disabled:cursor-wait disabled:opacity-70"
    >
      {loading ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
          {loadingText}
        </>
      ) : (
        <>
          {children} <span aria-hidden="true">→</span>
        </>
      )}
    </button>
  );
}

export function QuoteNotice() {
  return (
    <div className="mb-5 flex gap-3 rounded-lg border border-[#E8DCC8] bg-[#FAF6EE] px-4 py-3 text-sm text-[#6B5432]">
      <span aria-hidden="true" className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-[#C79B50]" />
      <span>
        <strong className="font-semibold text-[#112B3C]">One quick step.</strong> Log in or create a free account to send your quote request. What you've typed in the form is saved.
      </span>
    </div>
  );
}
