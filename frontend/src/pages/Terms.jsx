import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By creating an account or using CampusConnect, you agree to follow these Terms and Conditions and campus community standards.",
  },
  {
    title: "2. Student Accounts & Security",
    body: "You are responsible for providing accurate registration details and keeping your login credentials confidential. Do not share your account or impersonate another student.",
  },
  {
    title: "3. Respectful Networking & Messaging",
    body: "CampusConnect is designed for constructive academic collaboration and student networking. Harassment, spam, and abusive behavior are strictly prohibited.",
  },
  {
    title: "4. Shared Learning Materials",
    body: "Only upload or share study notes and resources that you have permission to distribute. Do not upload harmful, plagiarized, or inappropriate files.",
  },
  {
    title: "5. Account Moderation",
    body: "CampusConnect administrators reserve the right to suspend accounts or remove content that violates these terms.",
  },
];

export default function Terms() {
  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F4F3FC] py-12 sm:py-16">
      <Container className="max-w-4xl">
        <Card className="space-y-6 p-6 sm:p-8">
          <div className="border-b border-[#E5E3F3] pb-4">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#5948DC] uppercase">
              Legal &amp; Guidelines
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#181743]">
              Terms and Conditions
            </h1>
            <p className="mt-2 text-sm text-[#5D5C7E]">
              Please review the guidelines for using the CampusConnect student
              networking and knowledge-sharing platform.
            </p>
          </div>

          <div className="space-y-5">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-base font-semibold text-[#181743]">
                  {section.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#5D5C7E]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[#E5E3F3] pt-5">
            <Button as={Link} to="/register">
              Create Account
            </Button>
            <Button as={Link} to="/" variant="outline">
              Back to Home
            </Button>
          </div>
        </Card>
      </Container>
    </section>
  );
}
