import express from "express";
import { register, login, logout, me } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", me);
router.post("/logout", logout);

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Auth API is working",
  });
});

export default router;
