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
    <label translate="no" className={`notranslate relative flex h-9 w-[112px] shrink-0 items-center whitespace-nowrap rounded-full border border-slate-200 px-3 text-sm font-semibold text-[#112B3C] transition hover:border-[#C79B50] hover:text-[#C79B50] sm:h-10 xl:w-[150px] ${className}`}>
      <span className="mr-1.5 hidden xl:inline">Language</span>
      <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Select language" className="w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent pr-4 outline-none">
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
        <option value="bn">বাংলা</option>
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-2 text-[10px]">▾</span>
    </label>
  );
}
