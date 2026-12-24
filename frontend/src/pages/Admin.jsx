import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { deleteUser, fetchUsers, updateUserRole } from "../api/users";

const ROLES = ["student", "admin"];

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Admin() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchUsers()
      .then((data) => {
        if (!active) return;
        setUsers(data.users || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleRoleChange(targetUser, nextRole) {
    if (nextRole === targetUser.role) return;
    setBusyId(targetUser.id);
    setError("");
    setFeedback("");
    try {
      const data = await updateUserRole(targetUser.id, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? data.user : u))
      );
      setFeedback(`Updated ${targetUser.name}'s role to ${nextRole}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteUser(targetUser) {
    setBusyId(targetUser.id);
    setError("");
    setFeedback("");
    try {
      await deleteUser(targetUser.id);
      setUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
      setFeedback(`Removed user ${targetUser.name}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <Card>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#5948DC] uppercase">
            Admin RBAC Panel
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#181743]">
            User &amp; Role Management
          </h1>
          <p className="mt-1 text-sm text-[#5D5C7E]">
            Only administrators can access this page, assign roles (
            <span className="font-semibold text-[#181743]">student, admin</span>),
            or remove accounts.
          </p>
        </Card>

        {feedback && <Alert type="success">{feedback}</Alert>}
        {error && <Alert type="error">{error}</Alert>}

        <Card className="overflow-hidden p-0">
          {loading ? (
            <p className="p-8 text-center text-sm text-[#5D5C7E]">
              Loading users...
            </p>
          ) : users.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#5D5C7E]">
              No users found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E3F3] bg-[#F8F7FD] text-xs font-semibold tracking-wider text-[#5D5C7E] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">ID</th>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Created At</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9FA] bg-white">
                  {users.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id} className="hover:bg-[#F8F7FD]/70">
                        <td className="px-5 py-3.5 font-medium text-[#5D5C7E]">
                          #{u.id}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#181743]">
                          {u.name}{" "}
                          {isSelf && (
                            <span className="ml-1 rounded-full bg-[#ECE9FA] px-2 py-0.5 text-xs font-medium text-[#5948DC]">
                              You
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-[#5D5C7E]">
                          {u.email}
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            aria-label={`Role for ${u.name}`}
                            value={u.role}
                            disabled={busyId === u.id || isSelf}
                            onChange={(e) =>
                              handleRoleChange(u, e.target.value)
                            }
                            className="rounded-lg border border-[#DDD9F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#181743] capitalize outline-none focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20 disabled:cursor-not-allowed disabled:bg-[#F4F3FC]"
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-[#5D5C7E]">
                          {formatDate(u.created_at)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={busyId === u.id || isSelf}
                            onClick={() => handleDeleteUser(u)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
    </div>
  );
}
