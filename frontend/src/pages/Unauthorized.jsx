import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

export default function Unauthorized() {
  const { user } = useAuth();

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-16">
      <Container className="max-w-lg">
        <Card className="space-y-4 text-center">
          <p className="text-5xl font-extrabold text-red-600">403</p>
          <h1 className="text-2xl font-bold text-navy-900">Access Denied</h1>
          <p className="text-sm text-slate-600">
            Your current role (
            <span className="font-semibold text-navy-900">
              {user?.role || "guest"}
            </span>
            ) does not have permission to open this page.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button as={Link} to="/dashboard">
              Back to Dashboard
            </Button>
            <Button as={Link} to="/events" variant="outline">
              Browse Events
            </Button>
          </div>
        </Card>
      </Container>
    </section>
  );
}
