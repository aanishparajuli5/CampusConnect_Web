import Container from "../layout/Container";
import FeatureCard from "./Featurecard";

const features = [
  {
    title: "Interest-based discovery",
    description:
      "Find students across classes with real interest-match percentages and shared hobbies.",
  },
  {
    title: "Controlled messaging",
    description:
      "Send connection invites first, then message accepted connections securely.",
  },
  {
    title: "Groups & campus events",
    description:
      "Join interest groups, share discussions, and register for upcoming campus events.",
  },
  {
    title: "PDF resource sharing",
    description:
      "Upload, categorize, and download verified PDF notes and study guides.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-navy-900 sm:text-4xl">
          Everything students need to collaborate
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          Designed specifically for student communities instead of generic social
          feeds.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
