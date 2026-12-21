const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {};
  const trimmedName = name.trim();
  if (trimmedName.length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (trimmedName.length > 100) {
    errors.name = "Name must be at most 100 characters";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}

export function validateEventForm({
  title,
  description,
  location,
  eventDate,
  capacity,
}) {
  const errors = {};
  if (title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters";
  } else if (title.trim().length > 150) {
    errors.title = "Title must be at most 150 characters";
  }

  if (description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters";
  } else if (description.trim().length > 1000) {
    errors.description = "Description must be at most 1000 characters";
  }

  if (location.trim().length < 2) {
    errors.location = "Location must be at least 2 characters";
  } else if (location.trim().length > 120) {
    errors.location = "Location must be at most 120 characters";
  }

  const parsedDate = new Date(eventDate);
  if (!eventDate || Number.isNaN(parsedDate.getTime())) {
    errors.eventDate = "Valid date and time is required";
  }

  const num = Number(capacity);
  if (!Number.isInteger(num) || num < 1 || num > 5000) {
    errors.capacity = "Capacity must be between 1 and 5000";
  }

  return errors;
}

export function validateStudent({ name, course }) {
  const errors = {};
  if (name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (course.trim().length < 2) {
    errors.course = "Course must be at least 2 characters";
  }
  return errors;
}

export function validateCourse({ code, title, credits }) {
  const errors = {};
  if (code.trim().length < 2 || code.trim().length > 20) {
    errors.code = "Code must be 2 to 20 characters";
  }
  if (title.trim().length < 2 || title.trim().length > 150) {
    errors.title = "Title must be 2 to 150 characters";
  }
  const num = Number(credits);
  if (!Number.isInteger(num) || num < 1 || num > 6) {
    errors.credits = "Credits must be between 1 and 6";
  }
  return errors;
}
