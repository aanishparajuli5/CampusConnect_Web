import Container from "../layout/Container";

export default function Gallery() {
  return (
    <section
      id="campus-life"
      className="border-b border-[#E5E3F3] bg-[#F4F3FC] py-14 sm:py-20"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E3F3] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#5948DC] uppercase">
              Life on Campus
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#181743] sm:text-3xl">
              Built for real study tables, project labs, and peer groups.
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#5D5C7E]">
            From group exam prep in the library to hackathon sprints in the
            innovation lab, CampusConnect brings every corner of campus online.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <figure className="overflow-hidden rounded-xl border border-[#E5E3F3] bg-white shadow-[0_1px_3px_rgba(33,31,96,0.05)] lg:col-span-7">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE9FA]">
              <img
                src="/images/campus-library.jpg"
                alt="Students collaborating with laptops and notebooks inside the university library"
                className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 border-t border-[#E5E3F3] px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-[#181743]">
                  Shared Study Circles
                </p>
                <p className="mt-0.5 text-xs text-[#5D5C7E]">
                  Connect with classmates taking the same modules and share verified PDF notes.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#ECE9FA] px-2.5 py-1 text-[11px] font-semibold text-[#5948DC]">
                Library Commons
              </span>
            </figcaption>
          </figure>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <figure className="overflow-hidden rounded-xl border border-[#E5E3F3] bg-white shadow-[0_1px_3px_rgba(33,31,96,0.05)]">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE9FA]">
                <img
                  src="/images/campus-lab.jpg"
                  alt="University students reviewing software architecture and UI wireframes in the campus innovation lab"
                  className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                />
              </div>
              <figcaption className="border-t border-[#E5E3F3] px-5 py-3.5">
                <p className="text-sm font-semibold text-[#181743]">
                  Project &amp; Lab Collaboration
                </p>
                <p className="mt-0.5 text-xs text-[#5D5C7E]">
                  Coordinate capstone teams, group discussions, and event workshops.
                </p>
              </figcaption>
            </figure>

            <div className="overflow-hidden rounded-xl border border-[#211F60] bg-[#211F60] p-4 text-white shadow-[0_1px_3px_rgba(33,31,96,0.08)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#C8C1F7] uppercase">
                    Unified Workspace
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    One campus directory, zero noise.
                  </p>
                </div>
                <img
                  src="/images/campus-hub.svg"
                  alt="CampusConnect community board diagram"
                  className="h-16 w-28 shrink-0 rounded-lg border border-white/15 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
