import Container from "../layout/Container";

const features = [
  {
    number: "01",
    title: "Interest-based discovery",
    description:
      "Find students across classes with real interest-match percentages and shared hobbies.",
  },
  {
    number: "02",
    title: "Controlled messaging",
    description:
      "Send connection invites first, then message accepted connections securely.",
  },
  {
    number: "03",
    title: "Groups & campus events",
    description:
      "Join interest groups, share discussions, and register for upcoming campus events.",
  },
  {
    number: "04",
    title: "PDF resource sharing",
    description:
      "Upload, categorize, and download verified PDF notes and study guides.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-16 border-b border-[#E5E3F3] bg-white py-16 sm:py-20"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#5948DC] uppercase">
              Core Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#181743] sm:text-4xl">
              Everything students need to collaborate
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5D5C7E]">
              Designed specifically for student communities instead of generic
              social feeds.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="grid overflow-hidden rounded-xl border border-[#E5E3F3] sm:grid-cols-2">
              {features.map((feature, idx) => (
                <div
                  key={feature.title}
                  className={`border-[#E5E3F3] p-6 sm:p-7 ${
                    idx % 2 === 0 ? "sm:border-r" : ""
                  } ${idx < 2 ? "border-b" : idx === 2 ? "border-b sm:border-b-0" : ""}`}
                >
                  <span className="font-display text-sm font-bold text-[#5948DC] tabular-nums">
                    {feature.number}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#181743]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5D5C7E]">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
