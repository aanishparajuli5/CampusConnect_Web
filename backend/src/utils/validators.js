const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EVENT_CATEGORIES = [
  "Academic",
  "Workshop",
  "Club",
  "Networking",
  "Sports",
  "Other",
];

export const VALID_ROLES = ["admin", "student"];

export const isValidEmail = (email) => {
  return typeof email === "string" && EMAIL_REGEX.test(email.trim());
};

export const isValidPassword = (password) => {
  return typeof password === "string" && password.length >= 8;
};

export const isRequired = (value) => {
  return value !== undefined && value !== null && String(value).trim() !== "";
};

export function validateRegister(body) {
  const { name, email, password, role } = body ?? {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }

  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }

  if (name.trim().length > 100) {
    return "Name must be at most 100 characters";
  }

  if (!isValidEmail(email)) {
    return "Email is not valid";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }

  if (role !== undefined && !VALID_ROLES.includes(role)) {
    return "Role must be student or admin";
  }

  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }

  if (!isValidEmail(email)) {
    return "Email is not valid";
  }

  return null;
}

export function validateEvent(body) {
  const { title, description, category, location, eventDate, capacity } =
    body ?? {};

  if (typeof title !== "string" || title.trim().length < 3) {
    return "Event title must be at least 3 characters";
  }

  if (title.trim().length > 150) {
    return "Event title must be at most 150 characters";
  }

  if (typeof description !== "string" || description.trim().length < 10) {
    return "Description must be at least 10 characters";
  }

  if (description.trim().length > 1000) {
    return "Description must be at most 1000 characters";
  }

  if (category !== undefined && !EVENT_CATEGORIES.includes(category)) {
    return `Category must be one of: ${EVENT_CATEGORIES.join(", ")}`;
  }

  if (typeof location !== "string" || location.trim().length < 2) {
    return "Location must be at least 2 characters";
  }

  if (location.trim().length > 120) {
    return "Location must be at most 120 characters";
  }

  const parsedDate = new Date(eventDate);
  if (!eventDate || Number.isNaN(parsedDate.getTime())) {
    return "A valid event date and time is required";
  }

  if (capacity !== undefined && capacity !== "") {
    const num = Number(capacity);
    if (!Number.isInteger(num) || num < 1 || num > 5000) {
      return "Capacity must be a whole number between 1 and 5000";
    }
  }

  return null;
}
