import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const INTEREST_FILTERS = [
  "All",
  "Web Development",
  "AI & ML",
  "UI/UX Design",
  "Data Science",
  "Cybersecurity",
];

const PEERS = [
  {
    id: 1,
    name: "Aayusha Adhikari",
    course: "BSc (Hons) Computing • Year 2",
    match: 94,
    interests: ["Web Development", "UI/UX Design"],
    bio: "Building React + Node apps and looking for teammates for semester hackathons.",
  },
  {
    id: 2,
    name: "Sashank Karki",
    course: "BSc (Hons) Computing • Year 3",
    match: 89,
    interests: ["AI & ML", "Data Science"],
    bio: "Exploring neural networks, Python notebooks, and Kaggle study groups.",
  },
  {
    id: 3,
    name: "Aadhar Shrestha",
    course: "BSc Cybersecurity • Year 2",
    match: 85,
    interests: ["Cybersecurity", "Web Development"],
    bio: "Interested in OWASP web security, CTFs, and Linux server hardening.",
  },
  {
    id: 4,
    name: "Bhagirath Poudel",
    course: "BSc Computer Science • Year 2",
    match: 82,
    interests: ["Data Science", "AI & ML"],
    bio: "Sharing PostgreSQL notes, SQL query patterns, and analytics projects.",
  },
  {
    id: 5,
    name: "Prakriti Lama",
    course: "BA Digital Design • Year 3",
    match: 79,
    interests: ["UI/UX Design", "Web Development"],
    bio: "Designing clean component systems in Figma and Tailwind CSS.",
  },
  {
    id: 6,
    name: "Rohan Thapa",
    course: "BSc Networking • Year 3",
    match: 76,
    interests: ["Cybersecurity"],
    bio: "Preparing for network labs and organizing weekend study circles.",
  },
];

export default function Discover() {
  const [search, setSearch] = useState("");
  const [interest, setInterest] = useState("All");
  const [invitedIds, setInvitedIds] = useState([]);

  const filtered = PEERS.filter((peer) => {
    const matchesInterest =
      interest === "All" || peer.interests.includes(interest);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      peer.name.toLowerCase().includes(q) ||
      peer.course.toLowerCase().includes(q) ||
      peer.bio.toLowerCase().includes(q);
    return matchesInterest && matchesSearch;
  });

  function toggleInvite(id) {
    setInvitedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <Card>
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
            Interest-Based Discovery
          </p>
          <h1 className="mt-1 text-2xl font-bold text-navy-900">
            Discover Campus Peers
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Find students across courses based on shared academic interests and
            send a connection invite before messaging.
          </p>
        </Card>

        <Card className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search peers by name, course, or bio..."
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:max-w-sm"
            />
            <div className="flex flex-wrap gap-2">
              {INTEREST_FILTERS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setInterest(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    interest === tag
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((peer) => {
              const invited = invitedIds.includes(peer.id);
              return (
                <div
                  key={peer.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-bold text-navy-900">{peer.name}</h2>
                        <p className="text-xs text-slate-500">{peer.course}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        {peer.match}% match
                      </span>
                    </div>

                    <p className="text-sm text-slate-600">{peer.bio}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {peer.interests.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-2">
                    <Button
                      size="sm"
                      variant={invited ? "outline" : "primary"}
                      className="w-full"
                      onClick={() => toggleInvite(peer.id)}
                    >
                      {invited ? "Invite Sent (Cancel)" : "Send Connection Invite"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </Container>
    </section>
  );
}
