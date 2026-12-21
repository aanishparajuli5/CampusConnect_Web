import { api } from "./client";

export function fetchGroups({ search = "", category = "" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (category && category !== "All") params.set("category", category);
  const query = params.toString();
  return api(query ? `/groups?${query}` : "/groups");
}

export function fetchRecentDiscussions() {
  return api("/groups/discussions/recent");
}

export function fetchGroupById(id) {
  return api(`/groups/${id}`);
}

export function createGroupApi(payload) {
  return api("/groups", { method: "POST", body: payload });
}

export function updateGroupApi(id, payload) {
  return api(`/groups/${id}`, { method: "PUT", body: payload });
}

export function deleteGroupApi(id) {
  return api(`/groups/${id}`, { method: "DELETE" });
}

export function joinGroupApi(id) {
  return api(`/groups/${id}/join`, { method: "POST" });
}

export function leaveGroupApi(id) {
  return api(`/groups/${id}/join`, { method: "DELETE" });
}

export function createDiscussionApi(groupId, payload) {
  return api(`/groups/${groupId}/discussions`, {
    method: "POST",
    body: payload,
  });
}

export function updateDiscussionApi(groupId, discussionId, payload) {
  return api(`/groups/${groupId}/discussions/${discussionId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteDiscussionApi(groupId, discussionId) {
  return api(`/groups/${groupId}/discussions/${discussionId}`, {
    method: "DELETE",
  });
}

export function createReplyApi(groupId, discussionId, body) {
  return api(`/groups/${groupId}/discussions/${discussionId}/replies`, {
    method: "POST",
    body: { body },
  });
}
