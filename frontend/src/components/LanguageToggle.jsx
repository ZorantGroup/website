/* English / Hindi / Bengali switch powered by the Google Translate widget. */
const getLanguage = () => {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/(en|bn|hi)/);
  return match?.[1] || "en";
};

function setLanguage(language) {
  const host = window.location.hostname;
  const value = language === "en" ? "" : `/en/${language}`;
  const expiry = language === "en" ? "; expires=Thu, 01 Jan 1970 00:00:00 GMT" : "";
  document.cookie = `googtrans=${value}; path=/${expiry}`;
  if (host.includes(".")) document.cookie = `googtrans=${value}; path=/; domain=.${host}${expiry}`;
  sessionStorage.setItem("language-switching", "1");
  window.location.reload();
}

export default function LanguageToggle({ className = "" }) {
  const language = getLanguage();
  return (
    <label translate="no" className={`notranslate flex h-10 shrink-0 items-center gap-2 whitespace-nowrap text-base font-normal text-black transition-colors hover:text-[#C79B50] ${className}`}>
      <svg
        aria-hidden="true"
        className="h-5 w-5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.4 2.45 3.65 5.45 3.65 9S14.4 18.55 12 21c-2.4-2.45-3.65-5.45-3.65-9S9.6 5.45 12 3Z" />
      </svg>
      <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Select language" className="w-auto cursor-pointer appearance-none bg-transparent text-black outline-none">
        <option className="text-black" value="en">English</option>
        <option className="text-black" value="hi">हिन्दी</option>
        <option className="text-black" value="bn">বাংলা</option>
      </select>
    </label>
  );
}
