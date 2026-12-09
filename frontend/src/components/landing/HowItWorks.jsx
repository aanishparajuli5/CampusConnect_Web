import Container from "../layout/Container";
const steps = [
  {
    title: "Create an account",
    text: "Register with your email in under a minute.",
  },
  {
    title: "Log in securely",
    text: "Your session is protected by an httpOnly cookie.",
  },
  {
    title: "Use your dashboard",
    text: "Connect with peers, groups, and events on any device.",
  },
];
export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          How it works
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="text-center">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center
rounded-full bg-brand-600 text-lg font-bold text-white"
              >
                {index + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}