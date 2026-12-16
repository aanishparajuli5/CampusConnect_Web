import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  req.userId = user.id;
  req.user = user;
  next();
}

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError("Not logged in", 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        `Forbidden: requires ${allowedRoles.join(" or ")} role`,
        403
      );
    }

    next();
  };
}
