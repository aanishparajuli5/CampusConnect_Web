import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const INITIAL_REQUESTS = [
  {
    id: 101,
    name: "Prakriti Lama",
    course: "BA Digital Design • UI/UX",
  },
];

const INITIAL_THREADS = [
  {
    id: 1,
    name: "Aayusha Adhikari",
    role: "Student",
    messages: [
      {
        id: 1,
        sender: "them",
        text: "Hey! Are you joining Friday's React & Node workshop?",
        time: "10:15 AM",
      },
      {
        id: 2,
        sender: "me",
        text: "Yes, planning to! Let's review the RBAC endpoints beforehand.",
        time: "10:18 AM",
      },
    ],
  },
  {
    id: 2,
    name: "Sashank Karki",
    role: "Student",
    messages: [
      {
        id: 1,
        sender: "them",
        text: "I uploaded the Supervised Learning PDF notes in Resources.",
        time: "Yesterday",
      },
    ],
  },
];

export default function Messages() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [activeId, setActiveId] = useState(INITIAL_THREADS[0].id);
  const [draft, setDraft] = useState("");

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  function handleAcceptRequest(req) {
    setRequests((prev) => prev.filter((item) => item.id !== req.id));
    const newThread = {
      id: req.id,
      name: req.name,
      role: "Student",
      messages: [
        {
          id: 1,
          sender: "them",
          text: `Thanks for connecting! Excited to collaborate.`,
          time: "Just now",
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveId(newThread.id);
  }

  function handleDeclineRequest(id) {
    setRequests((prev) => prev.filter((item) => item.id !== id));
  }

  function handleSendMessage(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeThread) return;

    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              messages: [
                ...thread.messages,
                {
                  id: Date.now(),
                  sender: "me",
                  text,
                  time: new Date().toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  }),
                },
              ],
            }
          : thread
      )
    );
    setDraft("");
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <Card>
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
            Controlled Messaging
          </p>
          <h1 className="mt-1 text-2xl font-bold text-navy-900">
            Connections &amp; Messages
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Accept connection invites first, then chat directly with connected
            peers.
          </p>
        </Card>

        {requests.length > 0 && (
          <Card className="space-y-3">
            <h2 className="text-sm font-semibold tracking-wider text-slate-500 uppercase">
              Pending Connection Requests ({requests.length})
            </h2>
            <div className="divide-y divide-slate-100">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-navy-900">{req.name}</p>
                    <p className="text-xs text-slate-500">{req.course}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleAcceptRequest(req)}>
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeclineRequest(req.id)}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="space-y-2 md:col-span-1">
            <h2 className="text-sm font-semibold tracking-wider text-slate-500 uppercase">
              Connected Peers
            </h2>
            <div className="space-y-1.5 pt-1">
              {threads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setActiveId(thread.id)}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    thread.id === activeThread?.id
                      ? "bg-brand-50 text-brand-700 ring-1 ring-brand-100"
                      : "hover:bg-slate-100 text-navy-900"
                  }`}
                >
                  <p className="font-semibold">{thread.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {thread.messages[thread.messages.length - 1]?.text}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col justify-between space-y-4 md:col-span-2">
            <div>
              <div className="border-b border-slate-200 pb-3">
                <h2 className="font-bold text-navy-900">
                  {activeThread?.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Connected peer • {activeThread?.role}
                </p>
              </div>

              <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                {activeThread?.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === "me" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-sm rounded-2xl px-4 py-2.5 text-sm ${
                        msg.sender === "me"
                          ? "bg-brand-600 text-white"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 text-[11px] text-slate-400">
                      {msg.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSendMessage}
              className="flex gap-2 border-t border-slate-200 pt-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="min-h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
              <Button type="submit" size="sm">
                Send
              </Button>
            </form>
          </Card>
        </div>
      </Container>
    </section>
  );
}
