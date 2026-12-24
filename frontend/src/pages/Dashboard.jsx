import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Calendar,
  BookOpen,
  UserCheck,
  MessageSquare,
  ArrowRight,
  Clock,
  Shield,
  MapPin,
  Check,
  Plus,
  Sparkles,
  UserPlus,
  Search,
} from "lucide-react";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import Avatar from "../components/ui/Avatar";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useCampus } from "../hooks/useCampus";
import { fetchEvents } from "../api/events";
import { fetchResources } from "../api/resources";
import {
  createGroupApi,
  fetchGroups,
  fetchRecentDiscussions,
  joinGroupApi,
  leaveGroupApi,
} from "../api/groups";
import {
  INTEREST_OPTIONS,
  SAMPLE_EVENTS,
  SAMPLE_STUDENTS,
} from "../data/campusData";

function formatRole(role) {
  if (!role) return "Student";
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

function formatCreatedAt(value) {
  if (!value) return "Recently joined";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Recently joined";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getEventDateParts(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return { month: "TBD", day: "--", time: "Time TBD" };
  }
  return {
    month: d.toLocaleDateString(undefined, { month: "short" }).toUpperCase(),
    day: d.toLocaleDateString(undefined, { day: "2-digit" }),
    time: d.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

function CollaborationIllustration() {
  return (
    <svg
      viewBox="0 0 260 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-36 w-full max-w-[240px] select-none"
      aria-hidden="true"
    >
      <rect
        x="18"
        y="24"
        width="224"
        height="128"
        rx="16"
        fill="white"
        fillOpacity="0.1"
        stroke="white"
        strokeOpacity="0.22"
      />
      <rect
        x="34"
        y="38"
        width="96"
        height="38"
        rx="10"
        fill="white"
        fillOpacity="0.95"
      />
      <circle cx="52" cy="57" r="10" fill="#5948DC" />
      <path
        d="M48 57l3 3 5-6"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="68" y="49" width="48" height="6" rx="3" fill="#211F60" />
      <rect x="68" y="60" width="32" height="5" rx="2.5" fill="#C8C1F7" />
      <rect x="148" y="34" width="80" height="32" rx="10" fill="#E2DFFB" />
      <rect x="160" y="45" width="46" height="5" rx="2.5" fill="#211F60" />
      <rect x="160" y="54" width="30" height="4" rx="2" fill="#5948DC" />
      <circle cx="88" cy="108" r="15" fill="#F0EFFD" />
      <path
        d="M64 146c0-13 10.7-22 24-22s24 9 24 22"
        fill="#C8C1F7"
      />
      <circle cx="172" cy="108" r="15" fill="#E2DFFB" />
      <path
        d="M148 146c0-13 10.7-22 24-22s24 9 24 22"
        fill="white"
        fillOpacity="0.9"
      />
      <rect
        x="104"
        y="122"
        width="52"
        height="24"
        rx="5"
        fill="#211F60"
        stroke="white"
        strokeOpacity="0.5"
      />
      <circle cx="130" cy="134" r="4" fill="#C8C1F7" />
      <path
        d="M112 96c8-8 28-8 36 0"
        stroke="#E2DFFB"
        strokeWidth="2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const {
    groups: fallbackGroups,
    connections,
    toggleConnection,
    registeredEvents,
    toggleEventRegistration,
    resources,
  } = useCampus();

  const [groups, setGroups] = useState(
    fallbackGroups.map((g) => ({
      ...g,
      member_count: g.memberCount ?? 0,
      joined: g.id === 1,
    }))
  );
  const [recentDiscussions, setRecentDiscussions] = useState([]);
  const [events, setEvents] = useState(SAMPLE_EVENTS);
  const [resourceCount, setResourceCount] = useState(resources.length);
  const [homeSearch, setHomeSearch] = useState("");
  const [discussionFilter, setDiscussionFilter] = useState("All");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [groupName, setGroupName] = useState("");
  const [groupCategory, setGroupCategory] = useState("Coding");
  const [groupDesc, setGroupDesc] = useState("");
  const [groupNotice, setGroupNotice] = useState("");
  const [groupError, setGroupError] = useState("");

  useEffect(() => {
    let active = true;
    fetchEvents()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.events) && data.events.length > 0) {
          setEvents(data.events);
        }
      })
      .catch(() => {
        // Keep sample events if backend is unreachable
      });

    fetchResources()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.resources)) {
          setResourceCount(data.resources.length);
        }
      })
      .catch(() => {
        // Keep local count if backend is unreachable
      });

    fetchGroups()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.groups)) {
          setGroups(data.groups);
        }
      })
      .catch(() => {
        // Keep fallback groups if backend is unreachable
      });

    fetchRecentDiscussions()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.discussions)) {
          setRecentDiscussions(data.discussions);
        }
      })
      .catch(() => {
        // Keep empty/fallback if unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  const roleLabel = formatRole(user?.role);
  const isAdmin = user?.role?.toLowerCase() === "admin";
  const userInterests =
    user?.interests && user.interests.length > 0
      ? user.interests
      : ["Coding", "Football", "Gaming"];

  const query = homeSearch.trim().toLowerCase();

  const matchedStudents = SAMPLE_STUDENTS.map((student) => {
    const shared = student.interests.filter((tag) =>
      userInterests.includes(tag)
    );
    const total = new Set([...student.interests, ...userInterests]).size || 1;
    const match = Math.max(5, Math.round((shared.length / total) * 100));
    return { ...student, shared, match };
  })
    .filter(
      (s) =>
        !query ||
        s.name.toLowerCase().includes(query) ||
        s.course.toLowerCase().includes(query) ||
        s.interests.some((i) => i.toLowerCase().includes(query))
    )
    .sort((a, b) => b.match - a.match);

  const topMatches = matchedStudents.slice(0, 3);

  const recommendedGroups = [...groups]
    .filter(
      (g) =>
        !query ||
        g.name.toLowerCase().includes(query) ||
        g.category.toLowerCase().includes(query) ||
        g.description.toLowerCase().includes(query)
    )
    .sort((a, b) => {
      const aMatch = userInterests.includes(a.category) ? 1 : 0;
      const bMatch = userInterests.includes(b.category) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return (b.member_count ?? 0) - (a.member_count ?? 0);
    })
    .slice(0, 3);

  const popularGroups = [...groups]
    .sort((a, b) => (b.member_count ?? 0) - (a.member_count ?? 0))
    .slice(0, 4);

  const joinedCount = groups.filter((g) => g.joined).length;

  const visibleDiscussions = recentDiscussions
    .filter((item) => {
      const matchesTag =
        discussionFilter === "All" || item.tag === discussionFilter;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.body.toLowerCase().includes(query) ||
        item.group_name.toLowerCase().includes(query);
      return matchesTag && matchesSearch;
    })
    .slice(0, 5);

  const visibleEvents = events
    .filter(
      (ev) =>
        !query ||
        ev.title.toLowerCase().includes(query) ||
        ev.location.toLowerCase().includes(query)
    )
    .slice(0, 3);

  const overviewCards = [
    {
      label: "Student Matches",
      value: matchedStudents.length,
      subtitle: `${topMatches[0]?.match || 0}% top interest match`,
      to: "/discover",
      Icon: UserCheck,
    },
    {
      label: "Group Activity",
      value: recentDiscussions.length,
      subtitle: `${joinedCount} group${joinedCount === 1 ? "" : "s"} joined`,
      to: "/groups",
      Icon: MessageSquare,
    },
    {
      label: "Upcoming Events",
      value: events.length,
      subtitle: `${registeredEvents.length} registered`,
      to: "/events",
      Icon: Calendar,
    },
    {
      label: "Resources",
      value: resourceCount,
      subtitle: "Verified notes & links",
      to: "/resources",
      Icon: BookOpen,
    },
  ];

  async function handleToggleGroup(group) {
    try {
      const data = group.joined
        ? await leaveGroupApi(group.id)
        : await joinGroupApi(group.id);
      setGroups((prev) =>
        prev.map((g) =>
          g.id === group.id
            ? {
                ...g,
                joined: data.group.joined,
                member_count: data.group.member_count,
              }
            : g
        )
      );
    } catch {
      // Ignore if backend unavailable
    }
  }

  async function handleCreateGroup(e) {
    e.preventDefault();
    setGroupError("");
    setGroupNotice("");

    if (groupName.trim().length < 3) {
      setGroupError("Group name must be at least 3 characters.");
      return;
    }
    if (groupDesc.trim().length < 8) {
      setGroupError("Please add a short description (at least 8 characters).");
      return;
    }

    try {
      const data = await createGroupApi({
        name: groupName.trim(),
        category: groupCategory,
        description: groupDesc.trim(),
      });
      if (data?.group) {
        setGroups((prev) => [...prev, data.group]);
      }
      setGroupName("");
      setGroupCategory("Coding");
      setGroupDesc("");
      setGroupNotice(
        `Created "${data?.group?.name || groupName.trim()}" in PostgreSQL.`
      );
    } catch (err) {
      setGroupError(err.message);
    }
  }

  const inputClass =
    "min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6">
      {/* Top Search Bar & Profile Section */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5C7E]"
            strokeWidth={1.8}
          />
          <input
            type="search"
            aria-label="Search students, groups, discussions, or events"
            value={homeSearch}
            onChange={(e) => setHomeSearch(e.target.value)}
            placeholder="Search students, groups, discussions, or events..."
            className="min-h-10 w-full rounded-xl border border-[#E5E3F3] bg-white pr-4 pl-10 text-sm text-[#181743] shadow-[0_1px_3px_rgba(33,31,96,0.04)] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E3F3] bg-white px-3.5 py-2 shadow-[0_1px_3px_rgba(33,31,96,0.04)] sm:justify-end">
          <Link
            to="/profile"
            className="flex items-center gap-2.5 hover:opacity-90"
          >
            <Avatar
              name={user?.name}
              src={user?.avatar_path}
              colorIndex={0}
              size="sm"
              online
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#181743]">
                {user?.name || "Student"}
              </p>
              <p className="text-[11px] text-[#5D5C7E]">{roleLabel}</p>
            </div>
          </Link>
          {isAdmin && (
            <Button as={Link} to="/admin" size="sm" variant="outline">
              Admin
            </Button>
          )}
        </div>
      </div>

      {/* Welcome Banner */}
      <section className="overflow-hidden rounded-xl border border-[#4A39C9] bg-gradient-to-r from-[#211F60] via-[#4A39C9] to-[#5948DC] p-6 text-white shadow-[0_6px_20px_rgba(33,31,96,0.14)] sm:p-7">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white">
                {isAdmin ? (
                  <Shield className="h-3 w-3" strokeWidth={2} />
                ) : (
                  <Sparkles className="h-3 w-3" strokeWidth={2} />
                )}
                <span>{roleLabel} Account</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] text-white/90 tabular-nums">
                <Clock className="h-3 w-3" strokeWidth={1.8} />
                Joined {formatCreatedAt(user?.created_at)}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back, {user?.name || "Student"}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-white/85">
                {user?.email}
                {user?.course ? ` • ${user.course}` : ""}
                {user?.year ? ` (Year ${user.year})` : ""} — Collaborate in
                study communities, share course resources, and team up on campus
                projects.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button as={Link} to="/discover" variant="light" size="sm">
                <span>Find Student Matches</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </Button>
              <Link
                to="/groups"
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-white/30 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                Explore Groups
              </Link>
              <Link
                to="/profile"
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-white/30 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                My Profile
              </Link>
            </div>
          </div>

          <div className="hidden justify-end lg:col-span-4 lg:flex">
            <CollaborationIllustration />
          </div>
        </div>
      </section>

      {/* Quick Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overviewCards.map((card) => {
          const Icon = card.Icon;
          return (
            <Link key={card.label} to={card.to} className="group block">
              <Card
                hoverable
                className="flex h-full items-start justify-between gap-3 p-4"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-semibold text-[#5D5C7E]">
                    {card.label}
                  </p>
                  <p className="font-display text-2xl font-bold text-[#181743] tabular-nums">
                    {card.value}
                  </p>
                  <p className="truncate text-[11px] text-[#5D5C7E]">
                    {card.subtitle}
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFD] text-[#5948DC] transition-colors group-hover:bg-[#5948DC] group-hover:text-white">
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                </span>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recommended Groups */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#181743]">
              Recommended Groups
            </h2>
            <p className="text-xs text-[#5D5C7E]">
              Study and project communities matched to your interests:{" "}
              {userInterests.slice(0, 3).join(", ")}.
            </p>
          </div>
          <Link
            to="/groups"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
          >
            <span>All groups</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {recommendedGroups.map((group) => {
            const joined = Boolean(group.joined);
            const totalMembers = group.member_count ?? 0;
            return (
              <Card
                key={group.id}
                hoverable
                className="flex flex-col justify-between p-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Chip>{group.category}</Chip>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5D5C7E] tabular-nums">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
                      {totalMembers}
                    </span>
                  </div>
                  <Link
                    to={`/groups/${group.id}`}
                    className="block text-[15px] font-bold text-[#181743] hover:text-[#5948DC]"
                  >
                    {group.name}
                  </Link>
                  <p className="text-xs leading-relaxed text-[#5D5C7E]">
                    {group.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E5E3F3] pt-3">
                  <span className="truncate text-[11px] text-[#5D5C7E]">
                    By {group.creator_name || "CampusConnect"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      as={Link}
                      to={`/groups/${group.id}`}
                      size="sm"
                      variant="ghost"
                    >
                      Open
                    </Button>
                    <Button
                      size="sm"
                      variant={joined ? "outline" : "primary"}
                      onClick={() => handleToggleGroup(group)}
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
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Main Content: Student Discussion & Activity + Matching & Popular Groups */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Student Discussion & Activity */}
        <Card className="flex flex-col justify-between p-5 lg:col-span-7">
          <div className="space-y-4">
            <div className="flex flex-col gap-3 border-b border-[#E5E3F3] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#181743]">
                  Student Discussions &amp; Activity
                </h2>
                <p className="text-xs text-[#5D5C7E]">
                  Active Q&amp;A, knowledge shares, and topic discussions across
                  groups.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["All", "Question", "Knowledge Share", "Discussion"].map(
                  (tab) => (
                    <Chip
                      key={tab}
                      selected={discussionFilter === tab}
                      onClick={() => setDiscussionFilter(tab)}
                    >
                      {tab}
                    </Chip>
                  )
                )}
              </div>
            </div>

            {visibleDiscussions.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#5D5C7E]">
                No matching discussions found.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E3F3]">
                {visibleDiscussions.map((item) => (
                  <article
                    key={item.id}
                    className="flex items-start gap-3 py-3.5 first:pt-1 last:pb-1"
                  >
                    <Avatar
                      name={item.author}
                      colorIndex={item.id}
                      size="md"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#181743]">
                          {item.author}{" "}
                          <span className="font-normal text-[#5D5C7E]">
                            in{" "}
                            <Link
                              to={`/groups/${item.group_id}`}
                              className="font-semibold text-[#5948DC] hover:underline"
                            >
                              {item.group_name}
                            </Link>
                          </span>
                        </p>
                        <div className="flex items-center gap-1.5">
                          <Chip>{item.tag}</Chip>
                          <span className="text-[11px] text-[#5D5C7E]">
                            {formatCreatedAt(item.created_at)}
                          </span>
                        </div>
                      </div>
                      <Link
                        to={`/groups/${item.group_id}`}
                        className="block text-sm font-bold text-[#181743] hover:text-[#5948DC]"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs leading-relaxed text-[#5D5C7E]">
                        {item.body}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#E5E3F3] pt-3">
            <Link
              to="/groups"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
            >
              <span>Join a group discussion</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
            <Link
              to="/resources"
              className="text-xs font-semibold text-[#5D5C7E] hover:text-[#181743]"
            >
              Shared Resources
            </Link>
          </div>
        </Card>

        {/* Right Rail: Student Matching + Popular Groups */}
        <div className="space-y-6 lg:col-span-5">
          {/* Student Matching Card */}
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E3F3] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#181743]">
                  Student Matching
                </h2>
                <p className="text-xs text-[#5D5C7E]">
                  Compatibility based on shared interests
                </p>
              </div>
              <Link
                to="/discover"
                className="text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
              >
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {topMatches.map((student) => {
                const status = connections[student.id] || "none";
                return (
                  <div
                    key={student.id}
                    className="rounded-xl border border-[#E5E3F3] bg-[#F4F3FC]/55 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          name={student.name}
                          colorIndex={student.colorIndex}
                          online={student.online}
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedStudent(student)}
                            className="truncate text-left text-sm font-bold text-[#181743] hover:text-[#5948DC]"
                          >
                            {student.name}
                          </button>
                          <p className="text-[11px] text-[#5D5C7E]">
                            {student.course} • Year {student.year}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-[#5948DC] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                        {student.match}%
                      </span>
                    </div>

                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2DFFB]">
                      <div
                        className="h-full rounded-full bg-[#5948DC]"
                        style={{ width: `${student.match}%` }}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {student.shared.slice(0, 2).map((tag) => (
                          <Chip key={tag} variant="success">
                            <Check className="h-2.5 w-2.5" strokeWidth={2.2} />
                            <span>{tag}</span>
                          </Chip>
                        ))}
                      </div>
                      <Button
                        size="sm"
                        variant={status === "none" ? "primary" : "outline"}
                        onClick={() => toggleConnection(student.id)}
                      >
                        {status === "connected" ? (
                          <span>Connected</span>
                        ) : status === "pending" ? (
                          <span>Pending</span>
                        ) : (
                          <>
                            <UserPlus className="h-3 w-3" strokeWidth={2} />
                            <span>Connect</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Popular Groups Section */}
          <Card className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E3F3] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#181743]">
                  Popular Groups
                </h2>
                <p className="text-xs text-[#5D5C7E]">
                  Most active student communities
                </p>
              </div>
              <Link
                to="/groups"
                className="text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
              >
                All groups
              </Link>
            </div>

            <div className="divide-y divide-[#E5E3F3]">
              {popularGroups.map((group, idx) => {
                const joined = Boolean(group.joined);
                const count = group.member_count ?? 0;
                return (
                  <div
                    key={group.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="w-5 shrink-0 font-display text-xs font-bold text-[#5948DC] tabular-nums">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/groups/${group.id}`}
                          className="block truncate text-xs font-bold text-[#181743] hover:text-[#5948DC]"
                        >
                          {group.name}
                        </Link>
                        <p className="text-[11px] text-[#5D5C7E] tabular-nums">
                          {group.category} • {count} members
                        </p>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant={joined ? "outline" : "ghost"}
                      onClick={() => handleToggleGroup(group)}
                    >
                      {joined ? "Joined" : "Join"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Upcoming Student Activities & Create Group */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col justify-between p-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#E5E3F3] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFD] text-[#5948DC]">
                  <Calendar className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#181743]">
                    Upcoming Student Activities
                  </h2>
                  <p className="text-xs text-[#5D5C7E]">
                    Workshops, study circles, and meetups
                  </p>
                </div>
              </div>
              <Link
                to="/events"
                className="text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
              >
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {visibleEvents.map((ev) => {
                const { month, day, time } = getEventDateParts(ev.event_date);
                const registered = registeredEvents.includes(ev.id);
                const attendees =
                  (ev.attendees ?? 18) + (registered ? 1 : 0);
                return (
                  <div
                    key={ev.id}
                    className="flex flex-col gap-3 rounded-xl border border-[#E5E3F3] bg-[#F4F3FC]/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-[#E2DFFB] bg-[#F0EFFD]">
                        <span className="text-[10px] font-bold text-[#5948DC]">
                          {month}
                        </span>
                        <span className="font-display text-sm leading-none font-bold text-[#181743] tabular-nums">
                          {day}
                        </span>
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="truncate text-sm font-bold text-[#181743]">
                          {ev.title}
                        </p>
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-[#5D5C7E]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" strokeWidth={1.8} />
                            {time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" strokeWidth={1.8} />
                            {ev.location}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Users className="h-3 w-3" strokeWidth={1.8} />
                            {attendees}/{ev.capacity}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant={registered ? "outline" : "primary"}
                      onClick={() => toggleEventRegistration(ev.id)}
                      className="shrink-0"
                    >
                      {registered ? "Registered" : "Register"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 border-t border-[#E5E3F3] pt-3 text-right">
            <Link
              to="/events"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
            >
              <span>Manage or browse all events</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#E5E3F3] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFD] text-[#5948DC]">
                  <Plus className="h-4 w-4" strokeWidth={2} />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#181743]">
                    Create Group
                  </h2>
                  <p className="text-xs text-[#5D5C7E]">
                    Start a new study circle or project community
                  </p>
                </div>
              </div>
              <Link
                to="/groups"
                className="text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
              >
                All groups
              </Link>
            </div>

            {groupNotice && <Alert type="success">{groupNotice}</Alert>}
            {groupError && <Alert type="error">{groupError}</Alert>}

            <form onSubmit={handleCreateGroup} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="home-group-name"
                    className="text-xs font-semibold text-[#181743]"
                  >
                    Group name
                  </label>
                  <input
                    id="home-group-name"
                    type="text"
                    placeholder="e.g. React Study Jam"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="home-group-category"
                    className="text-xs font-semibold text-[#181743]"
                  >
                    Interest topic
                  </label>
                  <select
                    id="home-group-category"
                    value={groupCategory}
                    onChange={(e) => setGroupCategory(e.target.value)}
                    className={inputClass}
                  >
                    {INTEREST_OPTIONS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="home-group-desc"
                  className="text-xs font-semibold text-[#181743]"
                >
                  Group purpose &amp; description
                </label>
                <textarea
                  id="home-group-desc"
                  rows={3}
                  placeholder="Describe what members will discuss, learn, or build together..."
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
                />
              </div>

              <div className="flex items-center justify-end">
                <Button type="submit" size="sm">
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Create Group</span>
                </Button>
              </div>
            </form>
          </div>

          <div className="mt-4 border-t border-[#E5E3F3] pt-3 text-right">
            <Link
              to="/groups"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
            >
              <span>View all {groups.length} collaboration groups</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>
        </Card>
      </div>

      {/* Student Profile Preview Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || "Student Profile"}
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={selectedStudent.name}
                colorIndex={selectedStudent.colorIndex}
                size="lg"
                online={selectedStudent.online}
              />
              <div>
                <p className="text-sm font-bold text-[#181743]">
                  {selectedStudent.course} • Year {selectedStudent.year}
                </p>
                <p className="text-xs text-[#5D5C7E]">
                  {selectedStudent.studentId} • {selectedStudent.match}% Match
                </p>
              </div>
            </div>
            <p className="text-sm text-[#5D5C7E]">{selectedStudent.bio}</p>
            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#181743]">
                Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudent.skills.map((skill) => (
                  <Chip key={skill} variant="neutral">
                    {skill}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedStudent(null)}
              >
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  toggleConnection(selectedStudent.id);
                  setSelectedStudent(null);
                }}
              >
                {connections[selectedStudent.id] === "connected"
                  ? "Connected"
                  : connections[selectedStudent.id] === "pending"
                    ? "Confirm Connection"
                    : "Send Connect"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
