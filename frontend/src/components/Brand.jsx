
export const Arrow = () => (
  <span aria-hidden="true">→</span>
);

export default function Brand() {
  return (
    <a
      href="/#home"
      aria-label="Zorant Technology home"
      className="flex items-center gap-3"
    >
      <img
        src="/zorant-logo-3d-256.png"
        alt="Zorant logo"
        width="256"
        height="256"
        className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12"
      />

      <span className="flex flex-col">
        <strong className="font-brand text-base font-bold leading-tight tracking-tight text-[#112B3C] sm:text-lg">
          Zorant Technology
        </strong>

        <small className="mt-0.5 text-[9px] font-semibold tracking-[0.2px] text-slate-600 sm:text-[10px]">
          A Part of Zorant Group Private Limited
        </small>
      </span>
    </a>
  );
}
