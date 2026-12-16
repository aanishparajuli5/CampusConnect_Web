const variants = {
  primary:
    "bg-[#5948DC] text-white hover:bg-[#4A39C9] active:bg-[#3E2FB3]",
  outline:
    "border border-[#E5E3F3] bg-white text-[#181743] hover:border-[#5948DC] hover:text-[#5948DC]",
  ghost: "text-[#181743] hover:bg-[#F0EFFD] hover:text-[#5948DC]",
  danger: "bg-red-600 text-white hover:bg-red-700",
  success: "bg-emerald-700 text-white hover:bg-emerald-800",
  light: "bg-white text-[#211F60] hover:bg-[#F0EFFD]",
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
    sm: "min-h-9 px-3.5 text-xs",
    md: "min-h-10 px-4 text-sm",
    lg: "min-h-11 px-5 text-sm",
  };

  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5948DC] disabled:cursor-not-allowed disabled:opacity-55 ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
