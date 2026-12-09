import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <section className="bg-slate-50 py-12">
      <Container className="max-w-3xl">
        <Card className="space-y-3">
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
            CampusConnect Dashboard
          </p>
          <h1 className="text-2xl font-bold text-navy-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-slate-600">
            Signed in as <span className="font-medium">{user?.email}</span> (
            {user?.role})
          </p>
        </Card>
      </Container>
    </section>
  );
}
