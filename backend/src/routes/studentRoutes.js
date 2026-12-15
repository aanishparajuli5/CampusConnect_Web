import { Router } from "express";
import {
  getStudents,
  getStudentsById,
  createStudent,
  updateStudent,
  deleteStudents,
} from "../controllers/studentController.js";
import { authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getStudents);
router.get("/:id", getStudentsById);

router.post("/", authorize("admin", "teacher"), createStudent);
router.put("/:id", authorize("admin", "teacher"), updateStudent);

router.delete("/:id", authorize("admin"), deleteStudents);

export default router;
