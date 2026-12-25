import { useState } from "react";
import { AVATAR_COLORS } from "../../data/campusData";
import { uploadUrl } from "../../utils/urls";

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Avatar({
  name,
  src = "",
  colorIndex = 0,
  size = "md",
  online = false,
  className = "",
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const resolvedSrc = src ? uploadUrl(src) : "";
  const showImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;

  const sizes = {
    sm: "h-7 w-7 text-[11px]",
    md: "h-9 w-9 text-xs",
    lg: "h-12 w-12 text-base",
    xl: "h-20 w-20 text-xl",
  };
  const bg = AVATAR_COLORS[Math.abs(colorIndex) % AVATAR_COLORS.length];

  return (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      {showImage ? (
        <img
          key={resolvedSrc}
          src={resolvedSrc}
          alt={name || "User avatar"}
          onError={() => setFailedSrc(resolvedSrc)}
          className={`rounded-full object-cover ring-1 ring-[#E5E3F3] select-none ${sizes[size]}`}
        />
      ) : (
        <span
          className={`inline-flex items-center justify-center rounded-full font-display font-bold text-white select-none ${sizes[size]} ${bg}`}
        >
          {getInitials(name)}
        </span>
      )}
      {online && (
        <span
          aria-label="Online"
          className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#15803D]"
        />
      )}
    </span>
  );
}
