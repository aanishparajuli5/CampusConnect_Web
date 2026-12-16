import { Link } from "react-router-dom";
import { Menu, Bell } from "lucide-react";
import Logo from "../ui/Logo";
import { useCampus } from "../../hooks/useCampus";

export default function Topbar({ onOpenMenu }) {
  const { unreadCount } = useCampus();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-[#211F60] px-4 text-white md:hidden">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
        >
          <Menu className="h-4 w-4" strokeWidth={2} />
        </button>
        <Link to="/dashboard" aria-label="CampusConnect Home">
          <Logo light size="md" />
        </Link>
      </div>

      <Link
        to="/notifications"
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white"
      >
        <Bell className="h-4 w-4" strokeWidth={1.8} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 inline-flex h-2 w-2 rounded-full bg-[#E11D48]" />
        )}
      </Link>
    </header>
  );
}
