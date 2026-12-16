export default function Chip({
  children,
  selected = false,
  variant = "default",
  onClick,
  className = "",
}) {
  const variants = {
    default: selected
      ? "bg-[#5948DC] text-white border-[#5948DC]"
      : "bg-[#F0EFFD] text-[#4A39C9] border-[#E2DFFB] hover:bg-[#E2DFFB]",
    success: "bg-[#ECFDF3] text-[#15803D] border-emerald-200",
    warning: "bg-[#FFFBEB] text-[#B45309] border-amber-200",
    neutral: "bg-slate-100 text-[#5D5C7E] border-[#E5E3F3]",
  };

  const base = `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-150 ${variants[variant]} ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        className={`${base} cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5948DC]`}
      >
        {children}
      </button>
    );
  }

  return <span className={base}>{children}</span>;
}
