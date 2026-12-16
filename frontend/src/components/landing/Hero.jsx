import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Container from "../layout/Container";
import Button from "../ui/Button";

const INDEX_ITEMS = [
  { num: "01", label: "Interest-based discovery" },
  { num: "02", label: "Controlled peer messaging" },
  { num: "03", label: "Groups & campus events" },
  { num: "04", label: "Verified PDF resources" },
];

export default function Hero() {
  return (
    <section
      id="top"
      className="border-b border-[#E5E3F3] bg-[#F4F3FC]"
    >
      <Container className="py-14 sm:py-20">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#5D5C7E] uppercase">
              Student Networking &amp; Knowledge-Sharing Platform
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#181743] sm:text-5xl lg:text-6xl lg:leading-[1.06]">
              Connect, share &amp; grow across your campus.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5D5C7E] sm:text-lg">
              Discover students who share your interests, build trusted
              connections, join interest-based groups, attend campus events, and
              exchange PDF learning resources in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button as={Link} to="/register" size="lg">
                <span>Create Account</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </Button>
              <Button as={Link} to="/login" size="lg" variant="outline">
                Log In
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#211F60] bg-[#211F60] p-6 text-white shadow-[0_1px_3px_rgba(33,31,96,0.08)] sm:p-7">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">
                  Platform Index
                </span>
                <span className="h-2 w-2 rounded-full bg-[#5948DC]" />
              </div>

              <ul className="divide-y divide-white/15 pt-1">
                {INDEX_ITEMS.map((item) => (
                  <li
                    key={item.num}
                    className="flex items-center justify-between py-3.5 text-sm"
                  >
                    <span className="font-medium text-white">{item.label}</span>
                    <span className="font-display text-xs font-bold text-[#C8C1F7] tabular-nums">
                      {item.num}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
