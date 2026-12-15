import mongoose, { Document, Schema, Types } from "mongoose";

interface IExperience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

interface IEducation {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
}

interface IProject {
  name: string;
  description: string;
  techStack: string[];
  link?: string;
}

interface IAnalysis {
  overallScore: number;
  clarity: { score: number; feedback: string };
  impact: { score: number; feedback: string };
  formatting: { score: number; feedback: string };
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

interface IJobMatch {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  summary: string;
}

interface IGapAnalysis {
  missingSkills: string[];
  missingExperience: string[];
  recommendations: string[];
}

export interface IResume extends Document {
  user: Types.ObjectId;
  title: string;
  personalInfo: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    github?: string;
  };
  summary?: string;
  experience: IExperience[];
  education: IEducation[];
  skills: string[];
  projects: IProject[];
  certifications?: string[];
  jobDescription?: string;
  generatedContent?: string;
  analysis?: IAnalysis;
  jobMatch?: IJobMatch;
  gapAnalysis?: IGapAnalysis;
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<IResume>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      default: "Untitled Resume",
    },
    personalInfo: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: String,
      location: String,
      linkedin: String,
      github: String,
    },
    summary: String,
    experience: [
      {
        company: { type: String, required: true },
        role: { type: String, required: true },
        startDate: { type: String, required: true },
        endDate: { type: String, required: true },
        bullets: [{ type: String }],
      },
    ],
    education: [
      {
        institution: { type: String, required: true },
        degree: { type: String, required: true },
        startDate: { type: String, required: true },
        endDate: { type: String, required: true },
      },
    ],
    skills: [{ type: String }],
    projects: [
      {
        name: { type: String, required: true },
        description: { type: String, required: true },
        techStack: [{ type: String }],
        link: String,
      },
    ],
    certifications: [{ type: String }],
    jobDescription: String,
    generatedContent: String,
    analysis: {
      overallScore: Number,
      clarity: { score: Number, feedback: String },
      impact: { score: Number, feedback: String },
      formatting: { score: Number, feedback: String },
      strengths: [String],
      weaknesses: [String],
      suggestions: [String],
    },
    jobMatch: {
      matchScore: Number,
      matchedKeywords: [String],
      missingKeywords: [String],
      summary: String,
    },
    gapAnalysis: {
      missingSkills: [String],
      missingExperience: [String],
      recommendations: [String],
    },
  },
  { timestamps: true }
);

const Resume = mongoose.model<IResume>("Resume", resumeSchema);
export default Resume;