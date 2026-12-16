import { Response } from "express";
import Profile from "../models/Profile";
import { AuthRequest } from "../middleware/authMiddleware";

// @desc    Get the logged-in user's saved profile (null if none yet)
// @route   GET /api/profile
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const profile = await Profile.findOne({ user: req.user?.id });
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Create or update the logged-in user's profile
// @route   PUT /api/profile
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { personalInfo, experience, education, skills, projects, certifications } =
      req.body ?? {};

    if (!personalInfo?.name || !personalInfo?.email) {
      res.status(400).json({ message: "Name and email are required" });
      return;
    }

    let profile = await Profile.findOne({ user: req.user?.id });
    if (!profile) profile = new Profile({ user: req.user?.id });

    profile.set({
      personalInfo,
      experience: experience ?? [],
      education: education ?? [],
      skills: skills ?? [],
      projects: projects ?? [],
      certifications: certifications ?? [],
    });
    await profile.save();

    res.status(200).json(profile);
  } catch (error) {
    if ((error as Error).name === "ValidationError") {
      res.status(400).json({
        message:
          "Some required fields are missing. Each experience needs a company, role, start date and end date. Each education needs an institution, degree and years. Each project needs a name and description.",
      });
      return;
    }
    res.status(500).json({ message: "Server error" });
  }
};