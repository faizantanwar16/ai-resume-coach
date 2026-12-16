export interface Experience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface Education {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
}

export interface Project {
  name: string;
  description: string;
  techStack: string[];
  link?: string;
}

export interface ResumeFormData {
  title: string;
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
  };
  experience: Experience[];
  education: Education[];
  skills: string[];
  projects: Project[];
  certifications: string[];
  jobDescription: string;
}
export interface Analysis {
  overallScore?: number;
  clarity?: { score: number; feedback: string };
  impact?: { score: number; feedback: string };
  formatting?: { score: number; feedback: string };
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

export interface JobMatch {
  matchScore?: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  summary?: string;
}

export interface GapAnalysis {
  missingSkills: string[];
  missingExperience: string[];
  recommendations: string[];
}

export interface SavedResume {
  _id: string;
  title: string;
  personalInfo: ResumeFormData["personalInfo"];
  jobDescription?: string;
  generatedContent?: string;
  analysis?: Analysis;
  jobMatch?: JobMatch;
  gapAnalysis?: GapAnalysis;
  createdAt: string;
}

export interface BulletRewriteResult {
  original: string;
  rewrites: string[];
}
 
export type ProfileData = Omit<ResumeFormData, "title" | "jobDescription">;