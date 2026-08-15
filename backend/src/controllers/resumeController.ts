import { Response } from "express";
import Resume from "../models/Resume";
import { askAI } from "../services/aiService";
import { buildResumeGenerationPrompt } from "../services/resumePrompts";
import { AuthRequest } from "../middleware/authMiddleware";

// @desc    Create a resume + generate AI-tailored content
// @route   POST /api/resumes/generate
export const generateResume = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      title,
      personalInfo,
      experience,
      education,
      skills,
      projects,
      certifications,
      jobDescription,
    } = req.body;

    if (!personalInfo?.name || !personalInfo?.email || !jobDescription) {
      res.status(400).json({
        message: "personalInfo (name, email) and jobDescription are required",
      });
      return;
    }

    const prompt = buildResumeGenerationPrompt(
      { personalInfo, experience, education, skills, projects, certifications },
      jobDescription
    );

    const generatedContent = await askAI(prompt, { maxTokens: 3000 });

    const resume = await Resume.create({
      user: req.user?.id,
      title: title || "Untitled Resume",
      personalInfo,
      experience,
      education,
      skills,
      projects,
      certifications,
      jobDescription,
      generatedContent,
    });

    res.status(201).json(resume);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: (error as Error).message });
  }
};

// @desc    Get all resumes for logged-in user
// @route   GET /api/resumes
export const getMyResumes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resumes = await Resume.find({ user: req.user?.id }).sort({ createdAt: -1 });
    res.status(200).json(resumes);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get single resume by ID
// @route   GET /api/resumes/:id
export const getResumeById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user?.id });
    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }
    res.status(200).json(resume);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};