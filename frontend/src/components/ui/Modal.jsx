import { useEffect } from "react";
import { X } from "lucide-react";
import Card from "./Card";

export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-[#181743]/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <Card className="relative z-10 w-full max-w-md space-y-4 p-5">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5E3F3] pb-3">
          <h2 className="text-lg font-bold text-[#181743]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-[#5D5C7E] hover:bg-[#F0EFFD] hover:text-[#181743]"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
        {children}
      </Card>
    </div>
  );
}
