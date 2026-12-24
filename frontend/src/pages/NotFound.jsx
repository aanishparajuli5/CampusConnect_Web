import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
export default function NotFound() {
  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F4F3FC] py-24">
      <Container className="max-w-lg text-center">
        <p className="font-display text-6xl font-bold tracking-tight text-[#5948DC]">
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold text-[#181743]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[#5D5C7E]">
          The page you are looking for does not exist.
        </p>
        <div className="mt-8 flex justify-center">
          <Button as={Link} to="/">
            Back to home
          </Button>
        </div>
      </Container>
    </section>
  );
}