import express from "express";
import {
  register,
  login,
  logout,
  me,
  updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = express.Router();

router.post("/register", uploadAvatar, checkFileSignature, register);
router.post("/login", login);
router.get("/me", protect, me);
router.put("/profile", protect, updateProfile);
router.post("/logout", protect, logout);

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Auth API is working",
  });
});

export default router;
