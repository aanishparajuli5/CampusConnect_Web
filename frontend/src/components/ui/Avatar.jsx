import { AVATAR_COLORS } from "../../data/campusData";

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Avatar({
  name,
  colorIndex = 0,
  size = "md",
  online = false,
  className = "",
}) {
  const sizes = {
    sm: "h-7 w-7 text-[11px]",
    md: "h-9 w-9 text-xs",
    lg: "h-12 w-12 text-base",
  };
  const bg = AVATAR_COLORS[Math.abs(colorIndex) % AVATAR_COLORS.length];

  return (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      <span
        className={`inline-flex items-center justify-center rounded-full font-display font-bold text-white select-none ${sizes[size]} ${bg}`}
      >
        {getInitials(name)}
      </span>
      {online && (
        <span
          aria-label="Online"
          className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#15803D]"
        />
      )}
    </span>
  );
}
