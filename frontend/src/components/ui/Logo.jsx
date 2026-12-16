export default function Logo({ light = false, compact = false, size = "md" }) {
  const iconBox =
    size === "lg" ? "h-9 w-11 rounded-lg" : "h-8 w-9 rounded-lg";
  const textSize = size === "lg" ? "text-xl" : "text-base";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`inline-flex shrink-0 items-center justify-center gap-1 bg-[#5948DC] ${iconBox}`}
        aria-hidden="true"
      >
        <span className="h-3 w-3 rounded-full border-2 border-white" />
        <span className="h-3 w-3 rounded-full border-2 border-white" />
      </span>
      {!compact && (
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${
            light ? "text-white" : "text-[#211F60]"
          }`}
        >
          CampusConnect
        </span>
      )}
    </span>
  );
}
