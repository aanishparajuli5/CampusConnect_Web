import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
    title: "Interest Discovery",
    description:
      "Connect with classmates who share your academic focus and hobbies.",
    status: "Profile ready",
  },
  {
    title: "Connections",
    description:
      "Send and manage campus connection requests before starting chats.",
    status: "Coming soon",
  },
  {
    title: "Groups & Events",
    description:
      "Join study groups, clubs, and upcoming events across CampusConnect.",
    status: "Coming soon",
  },
  {
    title: "Study Resources",
    description:
      "Browse and share verified PDF notes and guides with peers.",
    status: "Coming soon",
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
  const roleBadgeClass =
    ROLE_STYLES[user?.role?.toLowerCase()] ||
    "border-slate-200 bg-slate-100 text-slate-700";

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
    <Container className="py-10">
      <Card>{user?.name} ({roleLabel}) - {created.full}</Card>
      <Button onClick={handleLogout} disabled={loggingOut}>Log out</Button>
    </Container>
  );
}
