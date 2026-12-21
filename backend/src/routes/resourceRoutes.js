import { Router } from "express";
import {
  addResource,
  downloadResourceFile,
  getResources,
  removeResource,
} from "../controllers/resourceController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadPdf } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.use(protect);

router.get("/", getResources);
router.post("/", uploadPdf, checkFileSignature, addResource);
router.get("/:id/file", downloadResourceFile);
router.delete("/:id", removeResource);

export default router;
