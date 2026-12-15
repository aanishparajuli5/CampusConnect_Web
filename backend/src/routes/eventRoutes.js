import express from "express";
import {
  addEvent,
  editEvent,
  getEventById,
  getEvents,
  removeEvent,
} from "../controllers/eventController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getEvents);
router.get("/:id", getEventById);
router.post("/", authorize("admin", "teacher"), addEvent);
router.put("/:id", authorize("admin", "teacher"), editEvent);
router.delete("/:id", authorize("admin"), removeEvent);

export default router;
