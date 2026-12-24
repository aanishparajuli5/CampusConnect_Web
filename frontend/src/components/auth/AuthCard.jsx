import Logo from "../ui/Logo";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-start justify-center bg-[#F4F3FC] px-4 py-8 sm:items-center sm:py-12">
      <div className="w-full max-w-md rounded-xl border border-[#E5E3F3] bg-white p-6 shadow-[0_1px_3px_rgba(33,31,96,0.05)] sm:p-8">
        <div className="mb-4">
          <Logo />
        </div>
        <h1 className="text-2xl font-bold text-[#181743]">{title}</h1>
        <p className="mt-1 text-sm text-[#5D5C7E]">{subtitle}</p>
        <div className="mt-6">{children}</div>
        {footer && (
          <p className="mt-6 text-center text-sm text-[#5D5C7E]">{footer}</p>
        )}
      </div>
    </div>
  );
}
