import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

const ROLE_CAPABILITIES = [
  {
    action: "Browse Events, Discover Peers & Study Resources",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    action: "Create & Edit Campus Events",
    student: false,
    teacher: true,
    admin: true,
  },
  {
    action: "Delete Campus Events",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    action: "Manage Users & Assign Roles (Admin Panel)",
    student: false,
    teacher: false,
    admin: true,
  },
];

export default function Profile() {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || "student";

  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Not available";

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-12">
      <Container className="max-w-4xl space-y-6">
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Account Profile
            </p>
            <h1 className="mt-1 text-2xl font-bold text-navy-900">
              {user?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{user?.email}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button as={Link} to="/dashboard" variant="outline" size="sm">
              Dashboard
            </Button>
            {role === "admin" && (
              <Button as={Link} to="/admin" size="sm">
                Admin Panel
              </Button>
            )}
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-navy-900">
            Account Metadata
          </h2>
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Account ID</dt>
              <dd className="font-medium text-navy-900">#{user?.id}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Role</dt>
              <dd className="font-medium capitalize text-navy-900">{role}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Member Since</dt>
              <dd className="font-medium text-navy-900">{createdAt}</dd>
            </div>
          </dl>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-navy-900">
              Role-Based Access Matrix
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Permissions enforced by the CampusConnect backend for your{" "}
              <span className="font-semibold capitalize text-navy-900">
                {role}
              </span>{" "}
              role.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 pr-4">Capability</th>
                  <th className="px-3 py-2.5 text-center">Student</th>
                  <th className="px-3 py-2.5 text-center">Teacher</th>
                  <th className="px-3 py-2.5 text-center">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ROLE_CAPABILITIES.map((row) => (
                  <tr key={row.action}>
                    <td className="py-3 pr-4 font-medium text-navy-900">
                      {row.action}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {row.student ? "Allowed" : "—"}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {row.teacher ? "Allowed" : "—"}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {row.admin ? "Allowed" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Container>
    </section>
  );
}
