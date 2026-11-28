/*
  English / Bengali switch powered by the Google Translate widget.
  Google reads the "googtrans" cookie on page load, so switching sets
  (or clears) that cookie and reloads. Google's own bar is hidden in overrides.css.
*/
const isBengali = () => /googtrans=\/en\/bn/.test(document.cookie);

function setLanguage(bn) {
  const host = window.location.hostname;
  const value = bn ? "/en/bn" : "";
  const expiry = bn ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  // Google sets the cookie on both the host and the parent domain, so clear/set both.
  document.cookie = `googtrans=${value}; path=/${expiry}`;
  if (host.includes(".")) document.cookie = `googtrans=${value}; path=/; domain=.${host}${expiry}`;
  window.location.reload();
}

export default function LanguageToggle({ className = "" }) {
  const bn = isBengali();

  return (
    <button
      type="button"
      onClick={() => setLanguage(!bn)}
      translate="no"
      aria-label={bn ? "Switch to English" : "বাংলায় দেখুন (Switch to Bengali)"}
      title={bn ? "English" : "বাংলা"}
      className={`notranslate flex h-9 shrink-0 items-center rounded-full border border-slate-200 px-3 text-sm font-semibold text-[#112B3C] transition hover:border-[#C79B50] hover:text-[#C79B50] sm:h-10 ${className}`}
    >
      {bn ? "EN" : "বাংলা"}
    </button>
  );
}
