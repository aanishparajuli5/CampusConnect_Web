import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";

const SUBJECTS = ["All", "Software Engineering", "Databases", "AI & ML", "Networking"];

const INITIAL_RESOURCES = [
  {
    id: 1,
    title: "REST API & Express 5 Study Guide",
    subject: "Software Engineering",
    author: "Prof. Aarav Sharma",
    pages: 24,
    size: "1.8 MB",
    summary:
      "Concise notes covering Express middleware, error handling, JWT cookies, and RBAC route guards.",
  },
  {
    id: 2,
    title: "PostgreSQL Joins, Constraints & Indexing PDF",
    subject: "Databases",
    author: "Bhagirath Poudel",
    pages: 19,
    size: "1.2 MB",
    summary:
      "Schema design cheatsheet with foreign keys, CHECK constraints, and parameterized queries.",
  },
  {
    id: 3,
    title: "Supervised Learning Evaluation Notes",
    subject: "AI & ML",
    author: "Sashank Karki",
    pages: 31,
    size: "2.4 MB",
    summary:
      "Covers confusion matrices, precision/recall, cross-validation, and overfitting remedies.",
  },
  {
    id: 4,
    title: "HTTP, TLS & Cookie Security Basics",
    subject: "Networking",
    author: "Aadhar Shrestha",
    pages: 15,
    size: "980 KB",
    summary:
      "Walkthrough of CORS, SameSite cookies, httpOnly flags, and session protection.",
  },
];

export default function Resources() {
  const [subject, setSubject] = useState("All");
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const filtered = INITIAL_RESOURCES.filter((res) => {
    const matchesSubject = subject === "All" || res.subject === subject;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      res.title.toLowerCase().includes(q) ||
      res.summary.toLowerCase().includes(q) ||
      res.author.toLowerCase().includes(q);
    return matchesSubject && matchesSearch;
  });

  function toggleBookmark(item) {
    const exists = savedIds.includes(item.id);
    setSavedIds((prev) =>
      exists ? prev.filter((id) => id !== item.id) : [...prev, item.id]
    );
    setNotice(
      exists
        ? `Removed "${item.title}" from saved resources.`
        : `Saved "${item.title}" to your bookmarks.`
    );
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              PDF Resource Sharing
            </p>
            <h1 className="mt-1 text-2xl font-bold text-navy-900">
              Study Notes &amp; Resources
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Browse verified PDF study guides shared by peers and instructors.
            </p>
          </div>
          <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {savedIds.length} bookmarked
          </span>
        </Card>

        {notice && <Alert type="success">{notice}</Alert>}

        <Card className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search study notes by title or author..."
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:max-w-sm"
            />
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSubject(s)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    subject === s
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((item) => {
              const saved = savedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                        {item.subject}
                      </span>
                      <span className="text-xs text-slate-500">
                        PDF • {item.pages} pages • {item.size}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-navy-900">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600">{item.summary}</p>
                    <p className="text-xs text-slate-500">
                      Uploaded by{" "}
                      <span className="font-medium text-slate-700">
                        {item.author}
                      </span>
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3">
                    <Button
                      size="sm"
                      variant={saved ? "outline" : "primary"}
                      onClick={() => toggleBookmark(item)}
                    >
                      {saved ? "Bookmarked" : "Save Resource"}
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
