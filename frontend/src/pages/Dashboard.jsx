import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

const ROLE_STYLES = {
  admin: "border-purple-200 bg-purple-50 text-purple-700",
  teacher: "border-amber-200 bg-amber-50 text-amber-700",
  student: "border-brand-100 bg-brand-50 text-brand-700",
};

const WORKSPACE_MODULES = [
  {
    title: "Groups & Events",
    description:
      "Browse, search, and manage campus workshops, study circles, and networking meetups.",
    status: "Live CRUD + RBAC",
    to: "/events",
  },
  {
    title: "Interest Discovery",
    description:
      "Connect with classmates who share your academic focus and hobbies.",
    status: "Open",
    to: "/discover",
  },
  {
    title: "Connections & Chat",
    description:
      "Manage connection invites and chat directly with accepted peers.",
    status: "Open",
    to: "/messages",
  },
  {
    title: "Study Resources",
    description:
      "Browse and bookmark verified PDF notes and study guides with peers.",
    status: "Open",
    to: "/resources",
  },
];

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatRole(role) {
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

function formatCreatedAt(value) {
  if (!value) {
    return { date: "—", time: "—", full: "Not available" };
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { date: "—", time: "—", full: "Not available" };
  }
  return {
    date: parsed.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    time: parsed.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    }),
    full: parsed.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const created = formatCreatedAt(user?.created_at);
  const roleLabel = formatRole(user?.role);
  const roleKey = user?.role?.toLowerCase();
  const roleBadgeClass =
    ROLE_STYLES[roleKey] || "border-slate-200 bg-slate-100 text-slate-700";

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-accent-600 text-lg font-bold text-white shadow-sm">
              {getInitials(user?.name)}
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
                CampusConnect Dashboard
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-navy-900">
                  Welcome, {user?.name || "User"}
                </h1>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleBadgeClass}`}
                >
                  {roleLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{user?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button as={Link} to="/profile" variant="ghost">
              Profile &amp; Roles
            </Button>
            {roleKey === "admin" && (
              <Button as={Link} to="/admin" variant="primary">
                Admin Panel
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out..." : "Log out"}
            </Button>
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              User Name
            </p>
            <p className="truncate text-lg font-bold text-navy-900">
              {user?.name || "—"}
            </p>
            <p className="text-xs text-slate-500">Authenticated account</p>
          </Card>

          <Card className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Role
            </p>
            <p className="text-lg font-bold text-navy-900">{roleLabel}</p>
            <p className="text-xs text-slate-500">Campus access level</p>
          </Card>

          <Card className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Created Date
            </p>
            <p className="text-lg font-bold text-navy-900">{created.date}</p>
            <p className="text-xs text-slate-500">Account registration date</p>
          </Card>

          <Card className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Created Time
            </p>
            <p className="text-lg font-bold text-navy-900">{created.time}</p>
            <p className="text-xs text-slate-500">Local registration time</p>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="space-y-4 lg:col-span-1">
            <div>
              <h2 className="text-lg font-semibold text-navy-900">
                Account Details
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Your profile details synced from the CampusConnect backend.
              </p>
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-slate-500">Full name</dt>
                <dd className="text-right font-medium text-navy-900">
                  {user?.name || "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-slate-500">Email</dt>
                <dd className="truncate text-right font-medium text-navy-900">
                  {user?.email || "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-slate-500">Role</dt>
                <dd className="text-right font-medium text-navy-900">
                  {roleLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-slate-500">Account ID</dt>
                <dd className="text-right font-medium text-navy-900">
                  {user?.id ? `#${user.id}` : "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-slate-500">Created at</dt>
                <dd className="text-right font-medium text-navy-900">
                  {created.full}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="space-y-4 lg:col-span-2">
            <div>
              <h2 className="text-lg font-semibold text-navy-900">
                Campus Workspace
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore CampusConnect modules available for your{" "}
                {roleLabel.toLowerCase()} account.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {WORKSPACE_MODULES.map((item) => (
                <Link
                  key={item.title}
                  to={item.to}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-brand-500 hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-navy-900">
                        {item.title}
                      </h3>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
}
