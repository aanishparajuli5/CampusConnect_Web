import { AppError } from "../utils/AppError.js";
import { VALID_ROLES } from "../utils/validators.js";
import {
  deleteUserById,
  findAllUsers,
  findById,
  updateUserRole,
} from "../models/userModel.js";

function parseUserId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid user ID", 400);
  }
  return id;
}

export async function getUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
}

export async function changeUserRole(req, res) {
  const id = parseUserId(req.params.id);
  const { role } = req.body ?? {};

  if (!VALID_ROLES.includes(role)) {
    throw new AppError(
      `Role must be one of: ${VALID_ROLES.join(", ")}`,
      400
    );
  }

  if (role === "admin") {
    throw new AppError(
      "Admin role can only be created by seeding directly to the database",
      403
    );
  }

  if (id === req.user.id && role !== "admin") {
    throw new AppError("You cannot remove your own admin role", 400);
  }

  const existing = await findById(id);
  if (!existing) {
    throw new AppError("User not found", 404);
  }

  const user = await updateUserRole(id, role);
  res.json({
    message: "User role updated successfully",
    user,
  });
}

export async function removeUser(req, res) {
  const id = parseUserId(req.params.id);

  if (id === req.user.id) {
    throw new AppError("You cannot delete your own account", 400);
  }

  const deleted = await deleteUserById(id);
  if (!deleted) {
    throw new AppError("User not found", 404);
  }

  res.json({
    message: "User deleted successfully",
    user: deleted,
  });
}
