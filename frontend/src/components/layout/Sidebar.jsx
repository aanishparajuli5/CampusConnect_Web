import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Home,
  Compass,
  MessageSquare,
  Users,
  Calendar,
  BookOpen,
  GraduationCap,
  ClipboardList,
  Bell,
  Shield,
  User,
  LogOut,
  X,
} from "lucide-react";
import Logo from "../ui/Logo";
import { useAuth } from "../../hooks/useAuth";
import { useCampus } from "../../hooks/useCampus";

const MAIN_LINKS = [
  { label: "Home", to: "/dashboard", Icon: Home },
  { label: "Discover People", to: "/discover", Icon: Compass },
  { label: "Messages", to: "/messages", Icon: MessageSquare },
  { label: "Groups", to: "/groups", Icon: Users },
  { label: "Courses", to: "/courses", Icon: GraduationCap },
  { label: "Students", to: "/students", Icon: ClipboardList },
  { label: "Events", to: "/events", Icon: Calendar },
  { label: "Resources", to: "/resources", Icon: BookOpen },
  { label: "Notifications", to: "/notifications", Icon: Bell, hasUnread: true },
];

export default function Sidebar({ mobileOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useCampus();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    if (onClose) onClose();
    navigate("/");
  }

  function navLinkClass({ isActive }) {
    return `group relative flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
      isActive
        ? "bg-[#5948DC] text-white"
        : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;
  }

  function renderNav(collapsedOnTablet = false) {
    return (
      <div className="flex h-full flex-col bg-[#211F60] px-3 py-5 text-white">
        <div className="shrink-0">
          <Link
            to="/dashboard"
            onClick={onClose}
            aria-label="CampusConnect Home"
            className={`flex items-center ${
              collapsedOnTablet
                ? "md:justify-center lg:justify-start lg:px-1.5"
                : "px-1.5"
            }`}
          >
            <span
              className={
                collapsedOnTablet ? "md:hidden lg:inline-flex" : "inline-flex"
              }
            >
              <Logo light size="md" />
            </span>
            {collapsedOnTablet && (
              <span className="hidden md:inline-flex lg:hidden">
                <Logo light compact size="md" />
              </span>
            )}
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto"
        >
            {MAIN_LINKS.map((item) => {
              const Icon = item.Icon;
              const showBadge = item.hasUnread && unreadCount > 0;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  title={item.label}
                  aria-label={item.label}
                  className={navLinkClass}
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`flex items-center gap-2.5 ${
                          collapsedOnTablet
                            ? "md:mx-auto lg:mx-0"
                            : ""
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                        <span className={collapsedOnTablet ? "md:hidden lg:inline" : ""}>
                          {item.label}
                        </span>
                      </span>

                      {showBadge && (
                        <span
                          className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E11D48] px-1 text-[10px] font-bold text-white tabular-nums ${
                            collapsedOnTablet
                              ? "md:absolute md:top-1.5 md:right-1.5 md:h-2 md:min-w-2 md:p-0 md:text-[0px] lg:static lg:h-4 lg:min-w-4 lg:px-1 lg:text-[10px]"
                              : ""
                          }`}
                        >
                          {unreadCount}
                        </span>
                      )}

                      {isActive && (
                        <span className="sr-only">(current page)</span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}

            {user?.role === "admin" && (
              <NavLink
                to="/admin"
                onClick={onClose}
                title="Admin Panel"
                aria-label="Admin Panel"
                className={navLinkClass}
              >
                <span
                  className={`flex items-center gap-2.5 ${
                    collapsedOnTablet ? "md:mx-auto lg:mx-0" : ""
                  }`}
                >
                  <Shield className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span className={collapsedOnTablet ? "md:hidden lg:inline" : ""}>
                    Admin Panel
                  </span>
                </span>
              </NavLink>
            )}
          </nav>

        <div className="mt-3 shrink-0 space-y-1 border-t border-white/15 pt-3">
          <NavLink
            to="/profile"
            onClick={onClose}
            title="Profile"
            aria-label="Profile"
            className={navLinkClass}
          >
            <span
              className={`flex items-center gap-2.5 ${
                collapsedOnTablet ? "md:mx-auto lg:mx-0" : ""
              }`}
            >
              <User className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span className={collapsedOnTablet ? "md:hidden lg:inline" : ""}>
                Profile
              </span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <LogOut
              className={`h-4 w-4 shrink-0 ${
                collapsedOnTablet ? "md:mx-auto lg:mx-0" : ""
              }`}
              strokeWidth={1.8}
            />
            <span className={collapsedOnTablet ? "md:hidden lg:inline" : ""}>
              Logout
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <aside className="hidden md:fixed md:top-0 md:left-0 md:z-30 md:block md:h-screen md:w-18 lg:w-56">
        {renderNav(true)}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#181743]/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-64 max-w-[80vw] flex-col bg-[#211F60]">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="absolute top-4 right-3 rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
            {renderNav(false)}
          </div>
        </div>
      )}
    </>
  );
}
