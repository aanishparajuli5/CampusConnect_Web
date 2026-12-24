import { api } from "./client";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export function getCourses() {
  return api("/courses");
}

export function createCourse(data) {
  return api("/courses", { method: "POST", body: data });
}

export function updateCourse(id, data) {
  return api(`/courses/${id}`, { method: "PUT", body: data });
}

export function deleteCourse(id) {
  return api(`/courses/${id}`, { method: "DELETE" });
}

export function uploadCourseMaterial(id, formData) {
  return api(`/courses/${id}/material`, { method: "PUT", body: formData });
}

export function deleteCourseMaterial(id) {
  return api(`/courses/${id}/material`, { method: "DELETE" });
}

export function courseMaterialUrl(id) {
  return `${API_URL}/courses/${id}/material`;
}

export function enrollCourse(id) {
  return api(`/courses/${id}/enroll`, { method: "POST" });
}

export function unenrollCourse(id) {
  return api(`/courses/${id}/enroll`, { method: "DELETE" });
}

export function getCourseStudents(id) {
  return api(`/courses/${id}/students`);
}
