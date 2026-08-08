import { Router, Response } from "express";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import User from "../models/User";

const router = Router();

// @desc    Get logged-in user's profile
// @route   GET /api/users/me
router.get("/me", protect, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id);
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;