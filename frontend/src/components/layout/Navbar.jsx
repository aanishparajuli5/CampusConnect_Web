import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import Logo from "../ui/Logo";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";

const guestLinks = [
  { label: "Features", href: "/#features" },
  { label: "Campus Life", href: "/#campus-life" },
  { label: "How it works", href: "/#how" },
  { label: "Contact", href: "/#contact" },
];

const appLinks = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Courses", to: "/courses" },
  { label: "Students", to: "/students" },
  { label: "Events", to: "/events" },
  { label: "Resources", to: "/resources" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#E5E3F3] bg-white">
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          {user ? (
            <>
              {appLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm font-medium text-[#5D5C7E] hover:text-[#5948DC]"
                >
                  {link.label}
                </Link>
              ))}
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="text-sm font-semibold text-[#5948DC] hover:text-[#4A39C9]"
                >
                  Admin
                </Link>
              )}
            </>
          ) : (
            <>
              {guestLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-[#5D5C7E] hover:text-[#5948DC]"
                >
                  {link.label}
                </a>
              ))}
              <Link
                to="/terms"
                className="text-sm font-medium text-[#5D5C7E] hover:text-[#5948DC]"
              >
                Terms
              </Link>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 text-sm font-medium text-[#5D5C7E] hover:text-[#5948DC]"
              >
                <Avatar name={user.name} src={user.avatar_path} size="sm" />
                <span>{user.name}</span>
              </Link>
              <Button variant="outline" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>
              <Button as={Link} to="/register">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-10 rounded-lg px-3.5 text-sm font-semibold text-[#181743] hover:bg-[#F4F3FC] md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-[#E5E3F3] bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {user ? (
              <>
                {appLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#181743] hover:bg-[#F4F3FC]"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#181743] hover:bg-[#F4F3FC]"
                >
                  Profile
                </Link>
                {user.role === "admin" && (
                  <Link
                    to="/admin"
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#5948DC] hover:bg-[#F0EFFD]"
                  >
                    Admin Panel
                  </Link>
                )}
              </>
            ) : (
              <>
                {guestLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#181743] hover:bg-[#F4F3FC]"
                  >
                    {link.label}
                  </a>
                ))}
                <Link
                  to="/terms"
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#181743] hover:bg-[#F4F3FC]"
                >
                  Terms &amp; Conditions
                </Link>
              </>
            )}

            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <p className="px-3 text-sm text-[#5D5C7E]">
                    Signed in as {user.name} ({user.role})
                  </p>
                  <Button onClick={handleLogout}>Log out</Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Log in
                  </Button>
                  <Button as={Link} to="/register" onClick={closeMenu}>
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
