import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-brand-700 to-accent-600 px-6 py-12 text-center shadow-sm sm:px-12">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to find your campus circle?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">
            Create your profile, pick your interests, and start connecting with
            peers today.
          </p>
          <div className="mt-8 flex justify-center">
            <Button as={Link} to="/register" size="lg" variant="light">
              Create an account
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
