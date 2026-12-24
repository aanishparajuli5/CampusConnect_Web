import { Router } from "express";
import {
  addDiscussion,
  addGroup,
  addReply,
  editDiscussion,
  editGroup,
  getGroupById,
  getGroups,
  getRecentDiscussions,
  joinGroup,
  leaveGroup,
  removeDiscussion,
  removeGroup,
} from "../controllers/groupController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", getGroups);
router.get("/discussions/recent", getRecentDiscussions);
router.get("/:id", getGroupById);
router.post("/", addGroup);
router.put("/:id", editGroup);
router.delete("/:id", removeGroup);

router.post("/:id/join", joinGroup);
router.delete("/:id/join", leaveGroup);

router.post("/:id/discussions", addDiscussion);
router.put("/:id/discussions/:discussionId", editDiscussion);
router.delete("/:id/discussions/:discussionId", removeDiscussion);
router.post("/:id/discussions/:discussionId/replies", addReply);

export default router;
