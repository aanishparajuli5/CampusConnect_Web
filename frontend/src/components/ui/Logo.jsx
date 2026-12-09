export default function Logo({ light = false, size = "md" }) {
  const iconBox =
    size === "lg" ? "h-10 w-12 rounded-xl" : "h-8 w-10 rounded-lg";
  const textSize = size === "lg" ? "text-2xl" : "text-lg";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`inline-flex items-center justify-center gap-1 bg-gradient-to-br from-brand-500 to-accent-600 shadow-sm ${iconBox}`}
        aria-hidden="true"
      >
        <span className="h-3.5 w-3.5 rounded-full border-2 border-white/95" />
        <span className="h-3.5 w-3.5 rounded-full border-2 border-white/95" />
      </span>
      <span
        className={`font-bold tracking-tight ${textSize} ${
          light ? "text-white" : "text-navy-900"
        }`}
      >
        Campus<span className={light ? "text-indigo-300" : "text-brand-600"}>Connect</span>
      </span>
    </span>
  );
}
