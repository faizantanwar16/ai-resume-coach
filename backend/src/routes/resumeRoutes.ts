import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { generateResume, getMyResumes, getResumeById, analyzeResume } from "../controllers/resumeController";

const router = Router();

router.post("/generate", protect, generateResume);
router.get("/", protect, getMyResumes);
router.get("/:id", protect, getResumeById);
router.post("/:id/analyze", protect, analyzeResume);

export default router;