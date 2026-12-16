import { Response } from "express";
import Resume from "../models/Resume";
import { askAI, askAIForJSON } from "../services/aiService";
import {
  buildResumeGenerationPrompt,
  buildResumeAnalysisPrompt,
  buildJobMatchPrompt,
  buildGapAnalysisPrompt,
  buildBulletRewritePrompt,
  buildImproveResumePrompt,
  ConfirmedGap,
} from "../services/resumePrompts";
import { AuthRequest } from "../middleware/authMiddleware";

interface AnalysisResult {
  overallScore: number;
  clarity: { score: number; feedback: string };
  impact: { score: number; feedback: string };
  formatting: { score: number; feedback: string };
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

interface JobMatchResult {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  summary: string;
}

interface GapAnalysisResult {
  missingSkills: string[];
  missingExperience: string[];
  recommendations: string[];
}

interface BulletRewriteResult {
  original: string;
  rewrites: string[];
}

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

// @desc    Analyze an existing resume and return structured feedback
// @route   POST /api/resumes/:id/analyze
export const analyzeResume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user?.id });
    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }

    if (!resume.generatedContent) {
      res.status(400).json({ message: "This resume has no content to analyze" });
      return;
    }

    const prompt = buildResumeAnalysisPrompt(resume.generatedContent);
    resume.analysis = await askAIForJSON<AnalysisResult>(prompt, { maxTokens: 1500 });
    await resume.save();

    res.status(200).json(resume);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: (error as Error).message });
  }
};

// @desc    Score how well a resume matches its target job description
// @route   POST /api/resumes/:id/match-score
export const getJobMatchScore = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user?.id });
    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }

    if (!resume.generatedContent || !resume.jobDescription) {
      res.status(400).json({ message: "Resume must have generated content and a job description" });
      return;
    }

    const prompt = buildJobMatchPrompt(resume.generatedContent, resume.jobDescription);
    resume.jobMatch = await askAIForJSON<JobMatchResult>(prompt, { maxTokens: 1000 });
    await resume.save();

    res.status(200).json(resume);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: (error as Error).message });
  }
};

// @desc    Identify skill/experience gaps between resume and job description
// @route   POST /api/resumes/:id/gap-analysis
export const getGapAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user?.id });
    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }

    if (!resume.generatedContent || !resume.jobDescription) {
      res.status(400).json({ message: "Resume must have generated content and a job description" });
      return;
    }

    const prompt = buildGapAnalysisPrompt(resume.generatedContent, resume.jobDescription);
    resume.gapAnalysis = await askAIForJSON<GapAnalysisResult>(prompt, { maxTokens: 1200 });
    await resume.save();

    res.status(200).json(resume);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: (error as Error).message });
  }
};

// @desc    Rewrite a single bullet point into stronger alternatives
// @route   POST /api/resumes/rewrite-bullet
export const rewriteBullet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { bulletPoint, jobDescription } = req.body;

    if (!bulletPoint) {
      res.status(400).json({ message: "bulletPoint is required" });
      return;
    }

    const prompt = buildBulletRewritePrompt(bulletPoint, jobDescription);
    const result = await askAIForJSON<BulletRewriteResult>(prompt, { maxTokens: 600 });

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: (error as Error).message });
  }
};
// @desc    Delete a resume
// @route   DELETE /api/resumes/:id
export const deleteResume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user?.id });
    if (!resume) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }
    res.status(200).json({ message: "Resume deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
// @desc    Create an improved copy of a resume using gaps the user confirmed they truly have
// @route   POST /api/resumes/:id/improve
export const improveResume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const original = await Resume.findOne({ _id: req.params.id, user: req.user?.id });
    if (!original) {
      res.status(404).json({ message: "Resume not found" });
      return;
    }
    if (!original.generatedContent || !original.jobDescription) {
      res.status(400).json({ message: "Resume must have generated content and a job description" });
      return;
    }

    const rawConfirmed = Array.isArray(req.body?.confirmed) ? req.body.confirmed : [];
    const confirmed: ConfirmedGap[] = rawConfirmed
      .filter((c: { text?: unknown }) => c && typeof c.text === "string" && c.text.trim())
      .slice(0, 20)
      .map((c: { text: string; kind?: string; detail?: unknown }) => ({
        text: c.text.trim().slice(0, 120),
        kind: c.kind === "experience" ? "experience" : "skill",
        detail: typeof c.detail === "string" && c.detail.trim() ? c.detail.trim().slice(0, 300) : undefined,
      }));

    const o = original.toObject();

    const existingSkills: string[] = o.skills ?? [];
    const addedSkills = confirmed
      .filter((c) => c.kind === "skill")
      .map((c) => c.text)
      .filter((s) => !existingSkills.some((e) => e.toLowerCase() === s.toLowerCase()));
    const skills = [...existingSkills, ...addedSkills];

    const prompt = buildImproveResumePrompt(
      {
        personalInfo: o.personalInfo,
        experience: o.experience,
        education: o.education,
        skills,
        projects: o.projects,
        certifications: o.certifications,
      },
      original.generatedContent,
      original.jobDescription,
      confirmed
    );

    const generatedContent = await askAI(prompt, { maxTokens: 3000 });

    const jobMatch = await askAIForJSON<JobMatchResult>(
      buildJobMatchPrompt(generatedContent, original.jobDescription),
      { maxTokens: 1000 }
    );

    const improved = await Resume.create({
      user: req.user?.id,
      title: `${original.title} (improved)`,
      personalInfo: o.personalInfo,
      experience: o.experience,
      education: o.education,
      skills,
      projects: o.projects,
      certifications: o.certifications,
      jobDescription: original.jobDescription,
      generatedContent,
      jobMatch,
    });

    res.status(201).json(improved);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: (error as Error).message });
  }
};