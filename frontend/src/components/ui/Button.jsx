const variants = {
  primary:
    "bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-sm hover:from-brand-700 hover:to-accent-600",
  outline:
    "border border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-700 hover:bg-brand-50",
  ghost: "text-slate-700 hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
  success: "bg-emerald-600 text-white hover:bg-emerald-700",
  light: "bg-white text-brand-700 hover:bg-brand-50",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const sizes = {
    sm: "min-h-9 px-3.5 text-sm",
    md: "min-h-10 px-4 text-sm",
    lg: "min-h-11 px-5 text-base",
  };

  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
