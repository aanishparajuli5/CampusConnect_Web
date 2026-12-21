import { Router } from "express";
import {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  uploadMaterial,
  deleteMaterial,
  downloadMaterial,
  enroll,
  unenroll,
  listEnrolled,
} from "../controllers/courseController.js";
import { authorize } from "../middleware/authMiddleware.js";
import { uploadPdf } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", listCourses);
router.get("/:id", getCourse);
router.post("/", authorize("admin"), createCourse);
router.put("/:id", authorize("admin"), updateCourse);
router.delete("/:id", authorize("admin"), deleteCourse);
router.put(
  "/:id/material",
  authorize("admin"),
  uploadPdf,
  checkFileSignature,
  uploadMaterial
);
router.delete("/:id/material", authorize("admin"), deleteMaterial);
router.get("/:id/material", downloadMaterial);
router.post("/:id/enroll", authorize("student"), enroll);
router.delete("/:id/enroll", authorize("student"), unenroll);
router.get("/:id/students", authorize("admin"), listEnrolled);

export default router;
