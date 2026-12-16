export default function Card({ children, hoverable = false, className = "" }) {
  return (
    <div
      className={`rounded-xl border border-[#E5E3F3] bg-white p-5 shadow-[0_1px_3px_rgba(33,31,96,0.05)] ${
        hoverable
          ? "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(33,31,96,0.09)]"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
