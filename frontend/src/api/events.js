import { api } from "./client";

export function fetchEvents({ search = "", category = "" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (category && category !== "All") params.set("category", category);
  const query = params.toString();
  return api(query ? `/events?${query}` : "/events");
}

export function createEvent(payload) {
  return api("/events", { method: "POST", body: payload });
}

export function updateEvent(id, payload) {
  return api(`/events/${id}`, { method: "PUT", body: payload });
}

export function deleteEvent(id) {
  return api(`/events/${id}`, { method: "DELETE" });
}
