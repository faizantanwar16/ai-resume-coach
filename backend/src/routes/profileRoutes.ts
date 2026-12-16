import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { getProfile, updateProfile } from "../controllers/profileController";

const router = Router();

router.get("/", protect, getProfile);
router.put("/", protect, updateProfile);

export default router;