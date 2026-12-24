import { useState } from "react";
import { ArrowLeft, Search, Send } from "lucide-react";
import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import { useCampus } from "../hooks/useCampus";

export default function Messages() {
  const { threads, sendMessage, markThreadRead } = useCampus();
  const [activeId, setActiveId] = useState(3);
  const [mobileView, setMobileView] = useState("list");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");

  const filtered = threads.filter((t) =>
    t.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const activeThread =
    threads.find((t) => t.id === activeId) || filtered[0] || threads[0];

  function selectThread(thread) {
    setActiveId(thread.id);
    markThreadRead(thread.id);
    setMobileView("chat");
  }

  function handleSend(e) {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    sendMessage(activeThread.id, draft);
    setDraft("");
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#181743]">Messages</h1>
        <p className="mt-1 text-xs text-[#5D5C7E]">
          Chat directly with accepted campus connections.
        </p>
      </div>

      <Card className="grid min-h-[32rem] overflow-hidden p-0 md:grid-cols-[18rem_1fr]">
        <div
          className={`flex-col border-b border-[#E5E3F3] p-3 md:flex md:border-r md:border-b-0 ${
            mobileView === "chat" ? "hidden md:flex" : "flex"
          }`}
        >
          <div className="relative mb-3">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5D5C7E]"
              strokeWidth={1.8}
            />
            <input
              type="search"
              aria-label="Search conversations"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="min-h-9 w-full rounded-lg border border-[#DDD9F2] bg-[#F4F3FC]/60 pr-3 pl-8 text-xs text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:bg-white"
            />
          </div>

          <div className="space-y-1">
            {filtered.map((thread) => {
              const isActive = thread.id === activeThread?.id;
              const lastMsg =
                thread.messages[thread.messages.length - 1]?.text || "";
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => selectThread(thread)}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    isActive ? "bg-[#F0EFFD]" : "hover:bg-[#F4F3FC]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar
                      name={thread.name}
                      colorIndex={thread.colorIndex}
                      online={thread.online}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#181743]">
                        {thread.name}
                      </p>
                      <p className="truncate text-[11px] text-[#5D5C7E]">
                        {lastMsg}
                      </p>
                    </div>
                  </div>
                  {thread.unread > 0 && (
                    <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-[#5948DC] px-1 text-[10px] font-bold text-white tabular-nums">
                      {thread.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`flex-col justify-between ${
            mobileView === "list" ? "hidden md:flex" : "flex"
          }`}
        >
          <div className="flex items-center gap-3 border-b border-[#E5E3F3] px-4 py-3.5 sm:px-5">
            <button
              type="button"
              onClick={() => setMobileView("list")}
              aria-label="Back to conversations"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E3F3] text-[#181743] hover:bg-[#F0EFFD] md:hidden"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            </button>

            <Avatar
              name={activeThread?.name}
              colorIndex={activeThread?.colorIndex}
              size="sm"
              online={activeThread?.online}
            />
            <div>
              <p className="text-sm font-bold text-[#181743]">
                {activeThread?.name}
              </p>
              <p className="text-[11px] text-[#5D5C7E]">
                {activeThread?.course} •{" "}
                {activeThread?.online ? "Online" : "Offline"}
              </p>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            {activeThread?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "me" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-md rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === "me"
                      ? "bg-[#5948DC] text-white"
                      : "border border-[#E5E3F3] bg-[#F4F3FC] text-[#181743]"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 text-[10px] text-[#5D5C7E] tabular-nums">
                  {msg.time}
                </span>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="flex gap-2 border-t border-[#E5E3F3] p-3.5"
          >
            <input
              type="text"
              aria-label="Type a message"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type a message..."
              className="min-h-10 flex-1 rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
            />
            <Button type="submit" size="sm">
              <Send className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Send</span>
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
