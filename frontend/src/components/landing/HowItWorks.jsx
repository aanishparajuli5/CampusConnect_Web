import Container from "../layout/Container";

const steps = [
  {
    number: "01",
    title: "Create an account",
    text: "Register with your email in under a minute.",
  },
  {
    number: "02",
    title: "Log in securely",
    text: "Your session is protected by an httpOnly cookie.",
  },
  {
    number: "03",
    title: "Use your dashboard",
    text: "Connect with peers, groups, and events on any device.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-[#F4F3FC] py-16 sm:py-20">
      <Container>
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5E3F3] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#5D5C7E] uppercase">
              Workflow
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#181743] sm:text-4xl">
              How it works
            </h2>
          </div>
          <p className="text-sm text-[#5D5C7E]">
            Three steps from signup to campus collaboration.
          </p>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="border-t-2 border-[#211F60] pt-5">
              <span className="font-display text-2xl font-bold text-[#5948DC] tabular-nums">
                {step.number}
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#181743]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5D5C7E]">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
