import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validators.js";
import {
  createUser,
  findByEmail,
  findById,
  updateUserProfile,
} from "../models/userModel.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { removeUpload } from "../utils/files.js";

function normalizeStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fall back to comma-separated parsing
      }
    }
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    student_id: user.student_id || "",
    course: user.course || "",
    year: user.year || "1",
    bio: user.bio || "",
    interests: user.interests || [],
    skills: user.skills || [],
    avatar_path: user.avatar_path || null,
    created_at: user.created_at,
  };
}

export async function register(req, res) {
  const newAvatarPath = req.file ? `avatars/${req.file.filename}` : null;
  const error = validateRegister(req.body);

  if (error) {
    await removeUpload(newAvatarPath);
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const role = "student";

  if (role !== "admin" && !newAvatarPath) {
    throw new AppError("Profile picture is required for user registration", 400);
  }

  const existing = await findByEmail(email);

  if (existing) {
    await removeUpload(newAvatarPath);
    throw new AppError("Email already registered", 409);
  }

  try {
    const passwordHash = await bcrypt.hash(req.body.password, 10);

    const user = await createUser({
      name,
      email,
      passwordHash,
      role,
      studentId:
        typeof req.body.studentId === "string" ? req.body.studentId.trim() : "",
      course: typeof req.body.course === "string" ? req.body.course.trim() : "",
      year: req.body.year ? String(req.body.year) : "1",
      bio: typeof req.body.bio === "string" ? req.body.bio.trim() : "",
      interests: normalizeStringArray(req.body.interests),
      skills: normalizeStringArray(req.body.skills),
      avatarPath: newAvatarPath,
    });

    res.status(201).json({
      message: "Registered successfully",
      user,
    });
  } catch (err) {
    await removeUpload(newAvatarPath);
    throw err;
  }
}

export async function login(req, res) {
  const error = validateLogin(req.body);

  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();

  const user = await findByEmail(email);

  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id);

  res.cookie(COOKIE_NAME, token, cookieOptions);

  res.json({
    message: "Logged in successfully",
    user: toPublicUser(user),
  });
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export async function updateProfile(req, res) {
  const { course, year, bio, interests, skills, studentId } = req.body ?? {};
  const updated = await updateUserProfile(req.userId, {
    course: typeof course === "string" ? course.trim() : "",
    year: year ? String(year) : "1",
    bio: typeof bio === "string" ? bio.trim() : "",
    interests: normalizeStringArray(interests),
    skills: normalizeStringArray(skills),
    studentId: typeof studentId === "string" ? studentId.trim() : undefined,
  });

  if (!updated) {
    throw new AppError("User not found", 404);
  }

  res.json({
    message: "Profile updated successfully",
    user: updated,
  });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
