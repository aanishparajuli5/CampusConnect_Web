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
    <section className="bg-slate-50 py-12 sm:py-16">
      <Container className="max-w-3xl">
        <Card className="space-y-6 p-6 sm:p-8">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Legal &amp; Guidelines
            </p>
            <h1 className="mt-1 text-3xl font-bold text-navy-900">
              Terms and Conditions
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Please review the guidelines for using the CampusConnect student
              networking and knowledge-sharing platform.
            </p>
          </div>

          <div className="space-y-5">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-base font-semibold text-navy-900">
                  {section.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5">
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
