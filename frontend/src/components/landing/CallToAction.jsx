import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="bg-[#F4F3FC] pb-16 sm:pb-20">
      <Container>
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#211F60] bg-[#211F60] px-6 py-10 text-white sm:flex-row sm:items-center sm:px-10 sm:py-12">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Ready to find your campus circle?
            </h2>
            <p className="mt-2 text-sm text-white/75 sm:text-base">
              Create your profile, pick your interests, and start connecting
              with peers today.
            </p>
          </div>
          <Button
            as={Link}
            to="/register"
            size="lg"
            variant="light"
            className="shrink-0"
          >
            <span>Create an account</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
          </Button>
        </div>
      </Container>
    </section>
  );
}
