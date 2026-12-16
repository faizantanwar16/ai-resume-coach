import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import {
  generateResume,
  getMyResumes,
  getResumeById,
  analyzeResume,
  getJobMatchScore,
  getGapAnalysis,
  rewriteBullet,
  deleteResume,
  improveResume,
} from "../controllers/resumeController";

const router = Router();

router.post("/rewrite-bullet", protect, rewriteBullet);
router.post("/generate", protect, generateResume);
router.get("/", protect, getMyResumes);
router.get("/:id", protect, getResumeById);
router.delete("/:id", protect, deleteResume);
router.post("/:id/analyze", protect, analyzeResume);
router.post("/:id/match-score", protect, getJobMatchScore);
router.post("/:id/gap-analysis", protect, getGapAnalysis);
router.post("/:id/improve", protect, improveResume);

export default router;