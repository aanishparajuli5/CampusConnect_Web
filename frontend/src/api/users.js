import { api } from "./client";

export function fetchUsers() {
  return api("/users");
}

export function updateUserRole(id, role) {
  return api(`/users/${id}/role`, { method: "PATCH", body: { role } });
}

export function deleteUser(id) {
  return api(`/users/${id}`, { method: "DELETE" });
}
