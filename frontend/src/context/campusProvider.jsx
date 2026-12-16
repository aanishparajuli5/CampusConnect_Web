import { useState } from "react";
import { CampusContext } from "./campusContext";
import {
  SAMPLE_GROUPS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_RESOURCES,
  SAMPLE_THREADS,
} from "../data/campusData";

export default function CampusProvider({ children }) {
  const [groups, setGroups] = useState(SAMPLE_GROUPS);
  const [joinedGroups, setJoinedGroups] = useState([1]);
  const [projectInterests, setProjectInterests] = useState([]);

  const [connections, setConnections] = useState({
    1: "connected",
    5: "connected",
    6: "connected",
  });

  const [registeredEvents, setRegisteredEvents] = useState([101]);
  const [resources, setResources] = useState(SAMPLE_RESOURCES);
  const [threads, setThreads] = useState(SAMPLE_THREADS);
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);

  function toggleConnection(studentId) {
    setConnections((prev) => {
      const current = prev[studentId] || "none";
      const next =
        current === "none"
          ? "pending"
          : current === "pending"
            ? "connected"
            : "none";
      return { ...prev, [studentId]: next };
    });
  }

  function toggleGroup(groupId) {
    setJoinedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  }

  function createGroup({ name, category, description, creatorName }) {
    const newGroup = {
      id: Date.now(),
      name: name.trim(),
      category,
      description: description.trim(),
      purpose: description.trim(),
      topics: [category, "Collaboration"],
      members: [
        {
          name: creatorName || "You",
          course: "Campus Member",
          role: "Lead",
          colorIndex: 0,
        },
      ],
      memberCount: 1,
      discussions: [],
      projects: [],
      sharedResources: [],
      activities: [],
    };
    setGroups((prev) => [newGroup, ...prev]);
    setJoinedGroups((prev) => [newGroup.id, ...prev]);
    return newGroup;
  }

  function addGroupDiscussion(groupId, { title, topic, tag, body, authorName }) {
    const discussion = {
      id: Date.now(),
      tag: tag || "Discussion",
      topic: topic?.trim() || "General",
      title: title.trim(),
      author: authorName || "Campus Student",
      colorIndex: 0,
      time: "Just now",
      body: body.trim(),
      replies: [],
    };
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, discussions: [discussion, ...(g.discussions || [])] }
          : g
      )
    );
  }

  function addDiscussionReply(groupId, discussionId, { body, authorName }) {
    const reply = {
      id: Date.now(),
      author: authorName || "Campus Student",
      time: "Just now",
      body: body.trim(),
    };
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              discussions: (g.discussions || []).map((d) =>
                d.id === discussionId
                  ? { ...d, replies: [...(d.replies || []), reply] }
                  : d
              ),
            }
          : g
      )
    );
  }

  function addGroupProject(
    groupId,
    { title, neededSkills, description, authorName }
  ) {
    const skillsList = Array.isArray(neededSkills)
      ? neededSkills
      : String(neededSkills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const project = {
      id: Date.now(),
      title: title.trim(),
      owner: authorName || "Campus Student",
      status: "Recruiting",
      spots: "Open for collaborators",
      neededSkills: skillsList.length > 0 ? skillsList : ["Collaboration"],
      description: description.trim(),
    };

    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, projects: [project, ...(g.projects || [])] }
          : g
      )
    );
  }

  function toggleProjectInterest(projectId) {
    setProjectInterests((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId]
    );
  }

  function addGroupResource(groupId, { title, type, note, authorName }) {
    const item = {
      id: Date.now(),
      title: title.trim(),
      type: type || "PDF",
      author: authorName || "Campus Student",
      note: note.trim(),
    };
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              sharedResources: [item, ...(g.sharedResources || [])],
            }
          : g
      )
    );
  }

  function toggleEventRegistration(eventId) {
    setRegisteredEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  }

  function addResource(newResource) {
    setResources((prev) => [newResource, ...prev]);
  }

  function sendMessage(threadId, text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: 0,
              messages: [
                ...t.messages,
                {
                  id: Date.now(),
                  sender: "me",
                  text: trimmed,
                  time: new Date().toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  }),
                },
              ],
            }
          : t
      )
    );
  }

  function markThreadRead(threadId) {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t))
    );
  }

  function markNotificationRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    );
  }

  function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  const unreadCount = notifications.filter((n) => n.unread).length;
  const connectedCount = Object.values(connections).filter(
    (status) => status === "connected"
  ).length;
  const pendingCount = Object.values(connections).filter(
    (status) => status === "pending"
  ).length;

  return (
    <CampusContext.Provider
      value={{
        groups,
        groupsCount: groups.length,
        createGroup,
        joinedGroups,
        toggleGroup,
        addGroupDiscussion,
        addDiscussionReply,
        addGroupProject,
        projectInterests,
        toggleProjectInterest,
        addGroupResource,
        connections,
        toggleConnection,
        connectedCount,
        pendingCount,
        registeredEvents,
        toggleEventRegistration,
        resources,
        addResource,
        threads,
        sendMessage,
        markThreadRead,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}
