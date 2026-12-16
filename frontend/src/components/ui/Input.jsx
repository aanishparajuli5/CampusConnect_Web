export default function Input({ label, id, error, className = "", ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-[#181743]">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? "true" : "false"}
        className={`min-h-10 w-full rounded-lg border bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20 ${
          error ? "border-red-500" : "border-[#DDD9F2]"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
