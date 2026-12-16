import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  MessageSquare,
  FolderGit2,
  BookOpen,
  Calendar,
  Check,
  Plus,
  Send,
  Search,
  MapPin,
  Clock,
  FileText,
  Link2,
  Download,
} from "lucide-react";
import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useCampus } from "../hooks/useCampus";

const GROUP_CATEGORIES = [
  "All",
  "Coding",
  "Design",
  "Technology",
  "Photography",
  "Football",
  "Reading",
];

const DISCUSSION_TAGS = ["Question", "Knowledge Share", "Discussion"];

const TABS = [
  { id: "overview", label: "Overview", Icon: Users },
  { id: "discussions", label: "Discussions", Icon: MessageSquare },
  { id: "projects", label: "Projects", Icon: FolderGit2 },
  { id: "resources", label: "Resources", Icon: BookOpen },
  { id: "members", label: "Members & Activities", Icon: Calendar },
];

export default function Groups() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    groups,
    joinedGroups,
    toggleGroup,
    addGroupDiscussion,
    addDiscussionReply,
    addGroupProject,
    projectInterests,
    toggleProjectInterest,
    addGroupResource,
  } = useCampus();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("overview");
  const [discussionFilter, setDiscussionFilter] = useState("All");

  // New discussion state
  const [discTitle, setDiscTitle] = useState("");
  const [discTopic, setDiscTopic] = useState("");
  const [discTag, setDiscTag] = useState("Question");
  const [discBody, setDiscBody] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});

  // New project state
  const [projTitle, setProjTitle] = useState("");
  const [projSkills, setProjSkills] = useState("");
  const [projDesc, setProjDesc] = useState("");

  // New resource state
  const [resTitle, setResTitle] = useState("");
  const [resType, setResType] = useState("PDF");
  const [resNote, setResNote] = useState("");

  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");

  const activeGroup = groupId
    ? groups.find((g) => String(g.id) === String(groupId))
    : null;

  const inputClass =
    "min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  // Directory View
  if (!activeGroup) {
    const filteredGroups = groups.filter((group) => {
      const matchesCat =
        categoryFilter === "All" || group.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        group.name.toLowerCase().includes(q) ||
        group.description.toLowerCase().includes(q) ||
        (group.topics || []).some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });

    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">
            Student Collaboration Groups
          </h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            Join topic-focused study communities to discuss coursework, share
            learning notes, and build team projects.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5C7E]"
              strokeWidth={1.8}
            />
            <input
              type="search"
              aria-label="Search groups"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search groups by name or topic..."
              className="min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white pr-4 pl-10 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {GROUP_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                selected={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </Chip>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGroups.map((group) => {
            const joined = joinedGroups.includes(group.id);
            const count = group.memberCount + (joined ? 1 : 0);
            const discCount = (group.discussions || []).length;
            const projCount = (group.projects || []).length;

            return (
              <Card
                key={group.id}
                hoverable
                className="flex flex-col justify-between p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Chip>{group.category}</Chip>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5D5C7E] tabular-nums">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
                      {count} members
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#181743]">
                      {group.name}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#5D5C7E]">
                      {group.description}
                    </p>
                  </div>

                  {group.topics && group.topics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {group.topics.slice(0, 3).map((topic) => (
                        <Chip key={topic} variant="neutral">
                          {topic}
                        </Chip>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-[#E5E3F3] pt-3 text-[11px] text-[#5D5C7E]">
                    <div className="flex -space-x-2">
                      {(group.members || []).slice(0, 3).map((member) => (
                        <Avatar
                          key={member.name}
                          name={member.name}
                          colorIndex={member.colorIndex}
                          size="sm"
                          className="rounded-full ring-2 ring-white"
                        />
                      ))}
                    </div>
                    <span className="tabular-nums">
                      {discCount} discussions • {projCount} projects
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setActiveTab("overview");
                      navigate(`/groups/${group.id}`);
                    }}
                  >
                    Explore Group
                  </Button>
                  <Button
                    size="sm"
                    variant={joined ? "outline" : "primary"}
                    onClick={() => toggleGroup(group.id)}
                  >
                    {joined ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#15803D]"
                          strokeWidth={2}
                        />
                        <span>Joined</span>
                      </>
                    ) : (
                      <span>Join</span>
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Group Workspace View (/groups/:groupId)
  const isJoined = joinedGroups.includes(activeGroup.id);
  const memberCount = activeGroup.memberCount + (isJoined ? 1 : 0);
  const membersList = isJoined
    ? [
        ...(activeGroup.members || []),
        ...(activeGroup.members?.some((m) => m.name === user?.name)
          ? []
          : [
              {
                name: user?.name || "You",
                course: user?.course
                  ? `${user.course}${user?.year ? ` • Year ${user.year}` : ""}`
                  : "Campus Member",
                role: "Member",
                colorIndex: 0,
              },
            ]),
      ]
    : activeGroup.members || [];

  const discussions = (activeGroup.discussions || []).filter(
    (d) => discussionFilter === "All" || d.tag === discussionFilter
  );
  const projects = activeGroup.projects || [];
  const sharedResources = activeGroup.sharedResources || [];
  const activities = activeGroup.activities || [];

  function handleCreateDiscussion(e) {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (discTitle.trim().length < 4) {
      setFormError("Discussion title must be at least 4 characters.");
      return;
    }
    if (discBody.trim().length < 8) {
      setFormError("Please write a brief question or explanation.");
      return;
    }
    addGroupDiscussion(activeGroup.id, {
      title: discTitle,
      topic: discTopic || activeGroup.topics?.[0] || activeGroup.category,
      tag: discTag,
      body: discBody,
      authorName: user?.name,
    });
    setDiscTitle("");
    setDiscTopic("");
    setDiscBody("");
    setNotice("Discussion posted to the community.");
  }

  function handleReplySubmit(e, discussionId) {
    e.preventDefault();
    const text = (replyDrafts[discussionId] || "").trim();
    if (!text) return;
    addDiscussionReply(activeGroup.id, discussionId, {
      body: text,
      authorName: user?.name,
    });
    setReplyDrafts((prev) => ({ ...prev, [discussionId]: "" }));
  }

  function handleCreateProject(e) {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (projTitle.trim().length < 4) {
      setFormError("Project title must be at least 4 characters.");
      return;
    }
    if (projDesc.trim().length < 8) {
      setFormError("Please describe the collaboration opportunity.");
      return;
    }
    addGroupProject(activeGroup.id, {
      title: projTitle,
      neededSkills: projSkills,
      description: projDesc,
      authorName: user?.name,
    });
    setProjTitle("");
    setProjSkills("");
    setProjDesc("");
    setNotice("Project collaboration opportunity posted.");
  }

  function handleShareResource(e) {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (resTitle.trim().length < 3) {
      setFormError("Resource title must be at least 3 characters.");
      return;
    }
    addGroupResource(activeGroup.id, {
      title: resTitle,
      type: resType,
      note: resNote || "Shared with group members.",
      authorName: user?.name,
    });
    setResTitle("");
    setResNote("");
    setNotice("Learning resource shared with this group.");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/groups")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          <span>Back to all groups</span>
        </button>

        <Button
          size="sm"
          variant={isJoined ? "outline" : "primary"}
          onClick={() => toggleGroup(activeGroup.id)}
        >
          {isJoined ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#15803D]" strokeWidth={2} />
              <span>Joined (Leave Group)</span>
            </>
          ) : (
            <span>Join Group</span>
          )}
        </Button>
      </div>

      {/* Group Overview & Purpose Header */}
      <Card className="space-y-4 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Chip>{activeGroup.category}</Chip>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5D5C7E] tabular-nums">
                <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
                {memberCount} members
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#181743]">
              {activeGroup.name}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-[#5D5C7E]">
              {activeGroup.purpose || activeGroup.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E3F3] pt-3">
          <span className="text-xs font-semibold text-[#181743]">Topics:</span>
          {(activeGroup.topics || []).map((topic) => (
            <Chip key={topic} variant="neutral">
              {topic}
            </Chip>
          ))}
        </div>
      </Card>

      {/* Workspace Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5E3F3] pb-3">
        {TABS.map((tab) => {
          const Icon = tab.Icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFormError("");
                setNotice("");
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#5948DC] text-white"
                  : "bg-white text-[#5D5C7E] hover:bg-[#F0EFFD] hover:text-[#181743]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {notice && <Alert type="success">{notice}</Alert>}
      {formError && <Alert type="error">{formError}</Alert>}

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Card className="space-y-4 p-5">
              <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
                <h2 className="text-base font-bold text-[#181743]">
                  Recent Topic Discussions
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("discussions")}
                  className="text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
                >
                  Open Discussions
                </button>
              </div>
              {(activeGroup.discussions || []).length === 0 ? (
                <p className="text-xs text-[#5D5C7E]">
                  No discussions yet. Switch to Discussions to ask the first
                  question!
                </p>
              ) : (
                <div className="divide-y divide-[#E5E3F3]">
                  {(activeGroup.discussions || []).slice(0, 3).map((d) => (
                    <div key={d.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip>{d.tag}</Chip>
                        <Chip variant="neutral">{d.topic}</Chip>
                        <span className="text-[11px] text-[#5D5C7E]">
                          {d.author} • {d.time}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#181743]">
                        {d.title}
                      </h3>
                      <p className="text-xs text-[#5D5C7E]">{d.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="space-y-4 p-5">
              <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
                <h2 className="text-base font-bold text-[#181743]">
                  Project Collaboration Opportunities
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("projects")}
                  className="text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
                >
                  All Projects
                </button>
              </div>
              {projects.length === 0 ? (
                <p className="text-xs text-[#5D5C7E]">
                  No open projects yet. Post a team project in the Projects tab.
                </p>
              ) : (
                <div className="space-y-3">
                  {projects.slice(0, 2).map((proj) => (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-[#E5E3F3] bg-[#F4F3FC]/45 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#181743]">
                          {proj.title}
                        </h3>
                        <Chip variant="success">{proj.status}</Chip>
                      </div>
                      <p className="mt-1 text-xs text-[#5D5C7E]">
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <Card className="space-y-3 p-5">
              <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
                <h2 className="text-base font-bold text-[#181743]">
                  Upcoming Group Activities
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("members")}
                  className="text-xs font-semibold text-[#5948DC]"
                >
                  Schedule
                </button>
              </div>
              {activities.length === 0 ? (
                <p className="text-xs text-[#5D5C7E]">
                  No scheduled activities yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-[#E5E3F3] bg-[#F4F3FC]/45 p-3.5"
                    >
                      <p className="text-sm font-bold text-[#181743]">
                        {act.title}
                      </p>
                      <p className="mt-1 text-xs text-[#5D5C7E]">
                        {act.date} • {act.time} • {act.venue}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="space-y-3 p-5">
              <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
                <h2 className="text-base font-bold text-[#181743]">
                  Shared Resources
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("resources")}
                  className="text-xs font-semibold text-[#5948DC]"
                >
                  View all
                </button>
              </div>
              {sharedResources.length === 0 ? (
                <p className="text-xs text-[#5D5C7E]">
                  No shared notes yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {sharedResources.slice(0, 3).map((res) => (
                    <div
                      key={res.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate font-semibold text-[#181743]">
                        {res.title}
                      </span>
                      <Chip>{res.type}</Chip>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Topic-Based Discussions & Q&A */}
      {activeTab === "discussions" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap gap-2">
              {["All", ...DISCUSSION_TAGS].map((tag) => (
                <Chip
                  key={tag}
                  selected={discussionFilter === tag}
                  onClick={() => setDiscussionFilter(tag)}
                >
                  {tag}
                </Chip>
              ))}
            </div>

            {discussions.length === 0 ? (
              <Card className="py-10 text-center text-xs text-[#5D5C7E]">
                No discussions in this category yet. Start one on the right!
              </Card>
            ) : (
              discussions.map((d) => (
                <Card key={d.id} className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={d.author} colorIndex={d.colorIndex} size="sm" />
                      <div>
                        <p className="text-xs font-bold text-[#181743]">
                          {d.author}
                        </p>
                        <p className="text-[11px] text-[#5D5C7E]">{d.time}</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <Chip>{d.tag}</Chip>
                      <Chip variant="neutral">{d.topic}</Chip>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#181743]">
                    {d.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#5D5C7E]">
                    {d.body}
                  </p>

                  {(d.replies || []).length > 0 && (
                    <div className="space-y-2 border-t border-[#E5E3F3] pt-3">
                      {d.replies.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-lg bg-[#F4F3FC] p-3 text-xs"
                        >
                          <p className="font-bold text-[#181743]">
                            {r.author}{" "}
                            <span className="font-normal text-[#5D5C7E]">
                              • {r.time}
                            </span>
                          </p>
                          <p className="mt-1 text-[#181743]">{r.body}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleReplySubmit(e, d.id)}
                    className="flex gap-2 border-t border-[#E5E3F3] pt-3"
                  >
                    <input
                      type="text"
                      placeholder={
                        isJoined
                          ? "Write a helpful reply or answer..."
                          : "Join group to reply..."
                      }
                      disabled={!isJoined}
                      value={replyDrafts[d.id] || ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [d.id]: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                    <Button type="submit" size="sm" disabled={!isJoined}>
                      <Send className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Reply</span>
                    </Button>
                  </form>
                </Card>
              ))
            )}
          </div>

          <div className="lg:col-span-5">
            <Card className="space-y-4 p-5">
              <h2 className="text-base font-bold text-[#181743]">
                Start a Discussion / Ask a Question
              </h2>
              {!isJoined && (
                <Alert type="error">
                  Join this group first to create new discussions.
                </Alert>
              )}
              <form onSubmit={handleCreateDiscussion} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    aria-label="Discussion type"
                    value={discTag}
                    onChange={(e) => setDiscTag(e.target.value)}
                    className={inputClass}
                  >
                    {DISCUSSION_TAGS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    aria-label="Topic"
                    placeholder="Topic (e.g. PostgreSQL)"
                    value={discTopic}
                    onChange={(e) => setDiscTopic(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <input
                  type="text"
                  aria-label="Discussion title"
                  placeholder="Title of your question or note..."
                  value={discTitle}
                  onChange={(e) => setDiscTitle(e.target.value)}
                  className={inputClass}
                />
                <textarea
                  rows={4}
                  aria-label="Discussion details"
                  placeholder="Share context, code details, or knowledge..."
                  value={discBody}
                  onChange={(e) => setDiscBody(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="w-full"
                  disabled={!isJoined}
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Post Discussion</span>
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 3: Project Collaboration Opportunities */}
      {activeTab === "projects" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {projects.length === 0 ? (
              <Card className="py-10 text-center text-xs text-[#5D5C7E]">
                No collaboration projects posted yet.
              </Card>
            ) : (
              projects.map((proj) => {
                const interested = projectInterests.includes(proj.id);
                return (
                  <Card key={proj.id} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#181743]">
                          {proj.title}
                        </h3>
                        <p className="text-xs text-[#5D5C7E]">
                          Led by {proj.owner} • {proj.spots}
                        </p>
                      </div>
                      <Chip variant="success">{proj.status}</Chip>
                    </div>
                    <p className="text-xs leading-relaxed text-[#5D5C7E]">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E3F3] pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {proj.neededSkills.map((skill) => (
                          <Chip key={skill}>{skill}</Chip>
                        ))}
                      </div>
                      <Button
                        size="sm"
                        variant={interested ? "outline" : "primary"}
                        onClick={() => toggleProjectInterest(proj.id)}
                      >
                        {interested ? "Collaborating ✓" : "Offer to Collaborate"}
                      </Button>
                    </div>
                  </Card>
                );
              })
            )}
          </div>

          <div className="lg:col-span-5">
            <Card className="space-y-4 p-5">
              <h2 className="text-base font-bold text-[#181743]">
                Post a Collaboration Project
              </h2>
              <form onSubmit={handleCreateProject} className="space-y-3">
                <input
                  type="text"
                  placeholder="Project title"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="Needed skills (comma separated)"
                  value={projSkills}
                  onChange={(e) => setProjSkills(e.target.value)}
                  className={inputClass}
                />
                <textarea
                  rows={3}
                  placeholder="Describe project goals and roles needed..."
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
                />
                <Button type="submit" size="sm" className="w-full">
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Post Project</span>
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 4: Shared Learning Resources */}
      {activeTab === "resources" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {sharedResources.length === 0 ? (
              <Card className="py-10 text-center text-xs text-[#5D5C7E]">
                No learning resources shared in this group yet.
              </Card>
            ) : (
              sharedResources.map((res) => (
                <Card
                  key={res.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFD] text-[#5948DC]">
                      {res.type === "Link" ? (
                        <Link2 className="h-4 w-4" strokeWidth={2} />
                      ) : (
                        <FileText className="h-4 w-4" strokeWidth={2} />
                      )}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[#181743]">
                          {res.title}
                        </h3>
                        <Chip>{res.type}</Chip>
                      </div>
                      <p className="mt-0.5 text-xs text-[#5D5C7E]">
                        {res.note}
                      </p>
                      <p className="mt-1 text-[11px] text-[#5D5C7E]">
                        Shared by {res.author}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setNotice(`Opened "${res.title}" (${res.type}).`)
                    }
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>Open</span>
                  </Button>
                </Card>
              ))
            )}
          </div>

          <div className="lg:col-span-5">
            <Card className="space-y-4 p-5">
              <h2 className="text-base font-bold text-[#181743]">
                Share a Learning Resource
              </h2>
              <form onSubmit={handleShareResource} className="space-y-3">
                <input
                  type="text"
                  placeholder="Resource title"
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  className={inputClass}
                />
                <select
                  value={resType}
                  onChange={(e) => setResType(e.target.value)}
                  className={inputClass}
                >
                  <option value="PDF">PDF Notes</option>
                  <option value="Link">Reference Link</option>
                </select>
                <textarea
                  rows={3}
                  placeholder="Short note on what this covers..."
                  value={resNote}
                  onChange={(e) => setResNote(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
                />
                <Button type="submit" size="sm" className="w-full">
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Share Resource</span>
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 5: Members & Activities */}
      {activeTab === "members" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4 p-5">
            <h2 className="text-base font-bold text-[#181743]">
              Members ({memberCount})
            </h2>
            <div className="divide-y divide-[#E5E3F3]">
              {membersList.map((m) => (
                <div
                  key={m.name}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={m.name} colorIndex={m.colorIndex} />
                    <div>
                      <p className="text-sm font-bold text-[#181743]">
                        {m.name}
                      </p>
                      <p className="text-xs text-[#5D5C7E]">
                        {m.course || "CampusConnect Student"}
                      </p>
                    </div>
                  </div>
                  <Chip variant={m.role === "Lead" ? "default" : "neutral"}>
                    {m.role || "Member"}
                  </Chip>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="text-base font-bold text-[#181743]">
              Group Activities
            </h2>
            {activities.length === 0 ? (
              <p className="text-xs text-[#5D5C7E]">
                No upcoming group activities scheduled yet.
              </p>
            ) : (
              <div className="space-y-3">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#E5E3F3] bg-[#F4F3FC]/45 p-4"
                  >
                    <h3 className="text-sm font-bold text-[#181743]">
                      {act.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5D5C7E]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" strokeWidth={1.8} />
                        {act.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
                        {act.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={1.8} />
                        {act.venue}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
