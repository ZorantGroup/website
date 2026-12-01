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

const languages = [["en", "English"], ["hi", "हिन्दी"], ["bn", "বাংলা"]];

export default function LanguageToggle({ className = "" }) {
  const language = getLanguage();
  const current = languages.find(([code]) => code === language)?.[1] || "English";
  return (
    <div className={`language-toggle notranslate group relative flex h-10 shrink-0 items-center gap-1 whitespace-nowrap text-[18px] font-normal text-[#112B3C] ${className}`} translate="no">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.25 2.45 3.35 5.45 3.35 9S14.25 18.55 12 21c-2.25-2.45-3.35-5.45-3.35-9S9.75 5.45 12 3Z" /></svg>
      <button type="button" className="cursor-pointer bg-transparent px-0 text-inherit outline-none" aria-haspopup="menu">{current}</button>
      <div className="language-menu invisible absolute left-0 top-full z-50 min-w-[120px] rounded-md border border-slate-200 bg-white p-1 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100" role="menu">
        {languages.map(([code, label]) => <button key={code} type="button" onClick={() => setLanguage(code)} className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-100" role="menuitem">{label}</button>)}
      </div>
    </div>
  );
}
