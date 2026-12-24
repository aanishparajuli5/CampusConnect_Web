import { api } from "./client";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export function fetchResources({ category = "", search = "" } = {}) {
  const params = new URLSearchParams();
  if (category && category !== "All") params.set("category", category);
  if (search.trim()) params.set("search", search.trim());
  const query = params.toString();
  return api(query ? `/resources?${query}` : "/resources");
}

export function createResource(formData) {
  return api("/resources", { method: "POST", body: formData });
}

export function updateResource(id, formData) {
  return api(`/resources/${id}`, { method: "PUT", body: formData });
}

export function deleteResource(id) {
  return api(`/resources/${id}`, { method: "DELETE" });
}

export function resourceFileUrl(id) {
  return `${API_URL}/resources/${id}/file`;
}
