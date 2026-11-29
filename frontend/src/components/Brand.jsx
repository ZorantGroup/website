
export const Arrow = () => (
  <span aria-hidden="true">→</span>
);

export default function Brand() {
  return (
    <a
      href="/#home"
      aria-label="Zorant Technology home"
      className="flex min-w-0 items-center gap-2.5 sm:gap-3"
    >
      <img
        src="/zorant-logo-exact.png"
        alt="Zorant logo"
        width="44"
        height="44"
        className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
      />

      <span className="flex min-w-0 flex-col">
        <strong translate="no" className="notranslate font-brand text-base font-bold leading-tight tracking-tight text-[#112B3C] sm:text-lg">
          Zorant Technology
        </strong>

        <small className="mt-0.5 truncate text-[9px] font-semibold tracking-[0.2px] text-slate-600 sm:text-[10px]">
          A Part of Zorant Group Private Limited
        </small>
      </span>
    </a>
  );
}
