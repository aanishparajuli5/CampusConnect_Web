import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section
      id="top"
      className="bg-gradient-to-b from-brand-50 via-white to-white"
    >
      <Container className="py-16 text-center sm:py-24">
        <p className="inline-block rounded-full bg-brand-100 px-3.5 py-1 text-xs font-semibold text-brand-700">
          Student Networking &amp; Knowledge-Sharing Platform
        </p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
          Connect, share &amp; grow across your campus
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Discover students who share your interests, build trusted connections,
          join interest-based groups, attend campus events, and exchange PDF
          learning resources in one place.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button as={Link} to="/register" size="lg" className="sm:min-w-44">
            Create Account
          </Button>
          <Button as={Link} to="/login" size="lg" variant="outline">
            Log In
          </Button>
        </div>
      </Container>
    </section>
  );
}
