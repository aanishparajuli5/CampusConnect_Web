import { useEffect, useState } from "react";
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
  Pencil,
  Trash2,
} from "lucide-react";
import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useCampus } from "../hooks/useCampus";
import { useDebounce } from "../hooks/useDebounce";
import { SAMPLE_GROUPS } from "../data/campusData";
import {
  createDiscussionApi,
  createGroupApi,
  createReplyApi,
  deleteDiscussionApi,
  deleteGroupApi,
  fetchGroupById,
  fetchGroups,
  joinGroupApi,
  leaveGroupApi,
  updateDiscussionApi,
  updateGroupApi,
} from "../api/groups";

const GROUP_CATEGORIES = [
  "All",
  "Coding",
  "Design",
  "Technology",
  "Photography",
  "Football",
  "Reading",
  "Academic",
  "Other",
];
const FORM_CATEGORIES = GROUP_CATEGORIES.filter((c) => c !== "All");
const DISCUSSION_TAGS = ["Question", "Knowledge Share", "Discussion"];

const TABS = [
  { id: "overview", label: "Overview", Icon: Users },
  { id: "discussions", label: "Discussions", Icon: MessageSquare },
  { id: "projects", label: "Projects", Icon: FolderGit2 },
  { id: "resources", label: "Resources", Icon: BookOpen },
  { id: "members", label: "Members & Activities", Icon: Calendar },
];

const INITIAL_GROUP_FORM = {
  name: "",
  category: "Coding",
  description: "",
  purpose: "",
  topics: "",
};

function formatTime(value) {
  if (!value) return "Recently";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Groups() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    addGroupProject,
    projectInterests,
    toggleProjectInterest,
    addGroupResource,
  } = useCampus();

  const isAdmin = user?.role === "admin";

  // Directory state
  const [groups, setGroups] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Group create/edit form state
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [groupForm, setGroupForm] = useState(INITIAL_GROUP_FORM);
  const [savingGroup, setSavingGroup] = useState(false);

  // Active group workspace state
  const [activeGroup, setActiveGroup] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [discussionFilter, setDiscussionFilter] = useState("All");

  // Discussion CRUD state
  const [editingDiscId, setEditingDiscId] = useState(null);
  const [discTitle, setDiscTitle] = useState("");
  const [discTopic, setDiscTopic] = useState("");
  const [discTag, setDiscTag] = useState("Question");
  const [discBody, setDiscBody] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});

  // Supplemental local tabs (projects & group-specific notes)
  const [extraProjects, setExtraProjects] = useState({});
  const [extraResources, setExtraResources] = useState({});
  const [projTitle, setProjTitle] = useState("");
  const [projSkills, setProjSkills] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [resTitle, setResTitle] = useState("");
  const [resType, setResType] = useState("PDF");
  const [resNote, setResNote] = useState("");

  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (groupId) return;
    let active = true;
    fetchGroups({ search: debouncedSearch, category: categoryFilter })
      .then((data) => {
        if (!active) return;
        setGroups(data.groups || []);
        setFormError("");
      })
      .catch((err) => {
        if (!active) return;
        setFormError(err.message);
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [groupId, debouncedSearch, categoryFilter]);

  useEffect(() => {
    if (!groupId) return;
    let active = true;
    fetchGroupById(groupId)
      .then((data) => {
        if (!active) return;
        setActiveGroup(data.group);
        setFormError("");
      })
      .catch((err) => {
        if (!active) return;
        setFormError(err.message);
        setActiveGroup(null);
      });
    return () => {
      active = false;
    };
  }, [groupId]);

  const inputClass =
    "min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  function openCreateGroup() {
    setEditingGroupId(null);
    setGroupForm(INITIAL_GROUP_FORM);
    setFormError("");
    setNotice("");
    setShowGroupForm(true);
  }

  function openEditGroup(group) {
    setEditingGroupId(group.id);
    setGroupForm({
      name: group.name || "",
      category: group.category || "Coding",
      description: group.description || "",
      purpose: group.purpose || "",
      topics: Array.isArray(group.topics) ? group.topics.join(", ") : "",
    });
    setFormError("");
    setNotice("");
    setShowGroupForm(true);
  }

  function closeGroupForm() {
    setShowGroupForm(false);
    setEditingGroupId(null);
    setGroupForm(INITIAL_GROUP_FORM);
  }

  async function handleGroupSubmit(e) {
    e.preventDefault();
    setFormError("");
    setNotice("");

    if (groupForm.name.trim().length < 3) {
      setFormError("Group name must be at least 3 characters.");
      return;
    }
    if (groupForm.description.trim().length < 8) {
      setFormError("Description must be at least 8 characters.");
      return;
    }

    setSavingGroup(true);
    try {
      if (editingGroupId) {
        const data = await updateGroupApi(editingGroupId, groupForm);
        setGroups((prev) =>
          prev.map((g) => (g.id === editingGroupId ? data.group : g))
        );
        if (activeGroup?.id === editingGroupId) {
          setActiveGroup((prev) => ({ ...prev, ...data.group }));
        }
        setNotice(`Updated "${data.group.name}".`);
      } else {
        const data = await createGroupApi(groupForm);
        setGroups((prev) => [...prev, data.group]);
        setNotice(`Created "${data.group.name}" and added you as Lead.`);
      }
      closeGroupForm();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSavingGroup(false);
    }
  }

  async function handleDeleteGroup(group) {
    setFormError("");
    setNotice("");
    try {
      await deleteGroupApi(group.id);
      setGroups((prev) => prev.filter((g) => g.id !== group.id));
      setNotice(`Deleted group "${group.name}".`);
      if (groupId && String(group.id) === String(groupId)) {
        navigate("/groups");
      }
    } catch (err) {
      setFormError(err.message);
    }
  }

  async function handleToggleMembership(group) {
    setFormError("");
    setNotice("");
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
      if (activeGroup?.id === group.id) {
        setActiveGroup(data.group);
      }
      setNotice(data.message);
    } catch (err) {
      setFormError(err.message);
    }
  }

  // Directory View
  if (!groupId) {
    return (
      <div className="mx-auto w-full max-w-[1440px] space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#181743]">
              Student Collaboration Groups
            </h1>
            <p className="mt-1 text-xs text-[#5D5C7E]">
              Create or join study communities. Group creators and admins can
              update or remove groups.
            </p>
          </div>

          <Button
            size="sm"
            onClick={showGroupForm ? closeGroupForm : openCreateGroup}
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            <span>{showGroupForm ? "Close Form" : "Create Group"}</span>
          </Button>
        </div>

        {notice && <Alert type="success">{notice}</Alert>}
        {formError && <Alert type="error">{formError}</Alert>}

        {showGroupForm && (
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
              <h2 className="text-base font-bold text-[#181743]">
                {editingGroupId ? "Edit Group" : "Create Collaboration Group"}
              </h2>
              <button
                type="button"
                onClick={closeGroupForm}
                className="text-xs font-semibold text-[#5D5C7E] hover:text-[#181743]"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleGroupSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="Group name"
                  placeholder="Group name (e.g. Cybersecurity Lab)"
                  value={groupForm.name}
                  onChange={(e) =>
                    setGroupForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className={inputClass}
                />
                <select
                  aria-label="Category"
                  value={groupForm.category}
                  onChange={(e) =>
                    setGroupForm((p) => ({ ...p, category: e.target.value }))
                  }
                  className={inputClass}
                >
                  {FORM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                aria-label="Topics"
                placeholder="Topics (comma separated, e.g. React, PostgreSQL, Auth)"
                value={groupForm.topics}
                onChange={(e) =>
                  setGroupForm((p) => ({ ...p, topics: e.target.value }))
                }
                className={inputClass}
              />

              <textarea
                rows={2}
                aria-label="Description"
                placeholder="Short summary of what this group collaborates on..."
                value={groupForm.description}
                onChange={(e) =>
                  setGroupForm((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
              />

              <textarea
                rows={2}
                aria-label="Purpose"
                placeholder="Group purpose & goals (optional)..."
                value={groupForm.purpose}
                onChange={(e) =>
                  setGroupForm((p) => ({ ...p, purpose: e.target.value }))
                }
                className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
              />

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={closeGroupForm}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={savingGroup}>
                  {savingGroup
                    ? "Saving..."
                    : editingGroupId
                      ? "Save Changes"
                      : "Create Group"}
                </Button>
              </div>
            </form>
          </Card>
        )}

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
              placeholder="Search groups by name or description..."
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

        {loadingList ? (
          <Card className="py-10 text-center text-sm text-[#5D5C7E]">
            Loading collaboration groups...
          </Card>
        ) : groups.length === 0 ? (
          <Card className="py-10 text-center">
            <p className="font-bold text-[#181743]">No groups found</p>
            <p className="mt-1 text-xs text-[#5D5C7E]">
              Try adjusting your search or create a new group above.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {groups.map((group) => {
              const canManage =
                isAdmin || (group.created_by && group.created_by === user?.id);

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
                        {group.member_count} members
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
                      <span>By {group.creator_name}</span>
                      <span className="tabular-nums">
                        {group.discussion_count} discussions
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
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
                        variant={group.joined ? "outline" : "primary"}
                        onClick={() => handleToggleMembership(group)}
                      >
                        {group.joined ? (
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

                    {canManage && (
                      <div className="flex justify-end gap-1.5 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          aria-label={`Edit ${group.name}`}
                          onClick={() => openEditGroup(group)}
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                          <span>Edit</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          aria-label={`Delete ${group.name}`}
                          onClick={() => handleDeleteGroup(group)}
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                          <span>Delete</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Group Workspace View (/groups/:groupId)
  const isLoadingDetail =
    !formError && (!activeGroup || String(activeGroup.id) !== String(groupId));

  if (isLoadingDetail) {
    return (
      <div className="mx-auto w-full max-w-[1440px]">
        <Card className="py-12 text-center text-sm text-[#5D5C7E]">
          Loading group workspace...
        </Card>
      </div>
    );
  }

  if (!activeGroup) {
    return (
      <div className="mx-auto w-full max-w-[1440px] space-y-4">
        <Alert type="error">{formError || "Group not found."}</Alert>
        <Button size="sm" variant="outline" onClick={() => navigate("/groups")}>
          Back to Groups
        </Button>
      </div>
    );
  }

  const canManageGroup =
    isAdmin || (activeGroup.created_by && activeGroup.created_by === user?.id);
  const canPost = isAdmin || activeGroup.joined;
  const sampleFallback = SAMPLE_GROUPS.find(
    (s) => s.name === activeGroup.name
  );

  const discussions = (activeGroup.discussions || []).filter(
    (d) => discussionFilter === "All" || d.tag === discussionFilter
  );
  const projects = [
    ...(extraProjects[activeGroup.id] || []),
    ...(sampleFallback?.projects || []),
  ];
  const sharedResources = [
    ...(extraResources[activeGroup.id] || []),
    ...(sampleFallback?.sharedResources || []),
  ];
  const activities = sampleFallback?.activities || [];

  function startEditDiscussion(d) {
    setEditingDiscId(d.id);
    setDiscTag(d.tag || "Question");
    setDiscTopic(d.topic || "");
    setDiscTitle(d.title || "");
    setDiscBody(d.body || "");
    setFormError("");
    setNotice("");
  }

  function resetDiscussionForm() {
    setEditingDiscId(null);
    setDiscTitle("");
    setDiscTopic("");
    setDiscTag("Question");
    setDiscBody("");
  }

  async function handleDiscussionSubmit(e) {
    e.preventDefault();
    setFormError("");
    setNotice("");
    if (discTitle.trim().length < 4) {
      setFormError("Discussion title must be at least 4 characters.");
      return;
    }
    if (discBody.trim().length < 6) {
      setFormError("Please write at least 6 characters for details.");
      return;
    }

    const payload = {
      title: discTitle.trim(),
      topic: discTopic.trim() || activeGroup.topics?.[0] || activeGroup.category,
      tag: discTag,
      body: discBody.trim(),
    };

    try {
      if (editingDiscId) {
        const data = await updateDiscussionApi(
          activeGroup.id,
          editingDiscId,
          payload
        );
        setActiveGroup((prev) => ({
          ...prev,
          discussions: prev.discussions.map((d) =>
            d.id === editingDiscId ? { ...d, ...data.discussion } : d
          ),
        }));
        setNotice("Discussion updated.");
      } else {
        const data = await createDiscussionApi(activeGroup.id, payload);
        setActiveGroup((prev) => ({
          ...prev,
          discussions: [data.discussion, ...(prev.discussions || [])],
        }));
        setNotice("Discussion posted to PostgreSQL.");
      }
      resetDiscussionForm();
    } catch (err) {
      setFormError(err.message);
    }
  }

  async function handleDeleteDiscussion(discussionId) {
    setFormError("");
    setNotice("");
    try {
      await deleteDiscussionApi(activeGroup.id, discussionId);
      setActiveGroup((prev) => ({
        ...prev,
        discussions: prev.discussions.filter((d) => d.id !== discussionId),
      }));
      if (editingDiscId === discussionId) resetDiscussionForm();
      setNotice("Discussion deleted.");
    } catch (err) {
      setFormError(err.message);
    }
  }

  async function handleReplySubmit(e, discussionId) {
    e.preventDefault();
    const text = (replyDrafts[discussionId] || "").trim();
    if (!text) return;
    setFormError("");
    try {
      const data = await createReplyApi(activeGroup.id, discussionId, text);
      setActiveGroup((prev) => ({
        ...prev,
        discussions: prev.discussions.map((d) =>
          d.id === discussionId
            ? { ...d, replies: [...(d.replies || []), data.reply] }
            : d
        ),
      }));
      setReplyDrafts((prev) => ({ ...prev, [discussionId]: "" }));
    } catch (err) {
      setFormError(err.message);
    }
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
    const newProj = {
      id: Date.now(),
      title: projTitle.trim(),
      owner: user?.name || "Campus Student",
      status: "Recruiting",
      spots: "Open for collaborators",
      neededSkills: projSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      description: projDesc.trim(),
    };
    setExtraProjects((prev) => ({
      ...prev,
      [activeGroup.id]: [newProj, ...(prev[activeGroup.id] || [])],
    }));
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
    const newRes = {
      id: Date.now(),
      title: resTitle.trim(),
      type: resType,
      author: user?.name || "Campus Student",
      note: resNote.trim() || "Shared with group members.",
    };
    setExtraResources((prev) => ({
      ...prev,
      [activeGroup.id]: [newRes, ...(prev[activeGroup.id] || [])],
    }));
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
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/groups")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          <span>Back to all groups</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {canManageGroup && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => handleDeleteGroup(activeGroup)}
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Delete Group</span>
            </Button>
          )}
          <Button
            size="sm"
            variant={activeGroup.joined ? "outline" : "primary"}
            onClick={() => handleToggleMembership(activeGroup)}
          >
            {activeGroup.joined ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-[#15803D]"
                  strokeWidth={2}
                />
                <span>Joined (Leave Group)</span>
              </>
            ) : (
              <span>Join Group</span>
            )}
          </Button>
        </div>
      </div>

      {/* Group Overview & Purpose Header */}
      <Card className="space-y-4 p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Chip>{activeGroup.category}</Chip>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5D5C7E] tabular-nums">
              <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
              {activeGroup.member_count} members
            </span>
            <span className="text-xs text-[#5D5C7E]">
              • Created by {activeGroup.creator_name}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#181743]">
            {activeGroup.name}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[#5D5C7E]">
            {activeGroup.purpose || activeGroup.description}
          </p>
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
                  {activeGroup.discussions.slice(0, 3).map((d) => (
                    <div
                      key={d.id}
                      className="space-y-1.5 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip>{d.tag}</Chip>
                        <Chip variant="neutral">{d.topic}</Chip>
                        <span className="text-[11px] text-[#5D5C7E]">
                          {d.author} • {formatTime(d.created_at)}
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
                <p className="text-xs text-[#5D5C7E]">No shared notes yet.</p>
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

      {/* Tab 2: Topic-Based Discussions & Q&A (Full PostgreSQL CRUD) */}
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
              discussions.map((d) => {
                const canManageDisc =
                  isAdmin || (d.user_id && d.user_id === user?.id);

                return (
                  <Card key={d.id} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={d.author}
                          src={d.author_avatar}
                          colorIndex={d.id}
                          size="sm"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#181743]">
                            {d.author}
                          </p>
                          <p className="text-[11px] text-[#5D5C7E]">
                            {formatTime(d.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Chip>{d.tag}</Chip>
                        <Chip variant="neutral">{d.topic}</Chip>
                        {canManageDisc && (
                          <>
                            <button
                              type="button"
                              aria-label={`Edit discussion ${d.title}`}
                              onClick={() => startEditDiscussion(d)}
                              className="rounded-md p-1 text-[#5D5C7E] hover:bg-[#F0EFFD] hover:text-[#5948DC]"
                            >
                              <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete discussion ${d.title}`}
                              onClick={() => handleDeleteDiscussion(d.id)}
                              className="rounded-md p-1 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                            </button>
                          </>
                        )}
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
                                • {formatTime(r.created_at)}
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
                          canPost
                            ? "Write a helpful reply or answer..."
                            : "Join group to reply..."
                        }
                        disabled={!canPost}
                        value={replyDrafts[d.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [d.id]: e.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                      <Button type="submit" size="sm" disabled={!canPost}>
                        <Send className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Reply</span>
                      </Button>
                    </form>
                  </Card>
                );
              })
            )}
          </div>

          <div className="lg:col-span-5">
            <Card className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#181743]">
                  {editingDiscId
                    ? "Edit Discussion"
                    : "Start a Discussion / Ask a Question"}
                </h2>
                {editingDiscId && (
                  <button
                    type="button"
                    onClick={resetDiscussionForm}
                    className="text-xs font-semibold text-[#5D5C7E] hover:text-[#181743]"
                  >
                    Cancel
                  </button>
                )}
              </div>

              {!canPost && !editingDiscId && (
                <Alert type="error">
                  Join this group first to create new discussions.
                </Alert>
              )}

              <form onSubmit={handleDiscussionSubmit} className="space-y-3">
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
                  disabled={!canPost && !editingDiscId}
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>
                    {editingDiscId ? "Save Changes" : "Post Discussion"}
                  </span>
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
              Members ({activeGroup.member_count})
            </h2>
            {(activeGroup.members || []).length === 0 ? (
              <p className="text-xs text-[#5D5C7E]">
                No members have joined yet. Click Join Group above to be the
                first member!
              </p>
            ) : (
              <div className="divide-y divide-[#E5E3F3]">
                {activeGroup.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={m.name}
                        src={m.avatar_path}
                        colorIndex={m.id}
                      />
                      <div>
                        <p className="text-sm font-bold text-[#181743]">
                          {m.name}
                        </p>
                        <p className="text-xs text-[#5D5C7E]">
                          {m.course
                            ? `${m.course}${m.year ? ` • Year ${m.year}` : ""}`
                            : "CampusConnect Student"}
                        </p>
                      </div>
                    </div>
                    <Chip variant={m.role === "Lead" ? "default" : "neutral"}>
                      {m.role || "Member"}
                    </Chip>
                  </div>
                ))}
              </div>
            )}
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
