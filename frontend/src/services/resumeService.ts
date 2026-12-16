import api from "./api";
import type {
  ResumeFormData,
  SavedResume,
  BulletRewriteResult,
} from "../types/resume";

export const generateResume = async (data: ResumeFormData): Promise<SavedResume> => {
  const { data: resume } = await api.post<SavedResume>("/resumes/generate", data);
  return resume;
};

export const getMyResumes = async (): Promise<SavedResume[]> => {
  const { data } = await api.get<SavedResume[]>("/resumes");
  return data;
};

export const getResumeById = async (id: string): Promise<SavedResume> => {
  const { data } = await api.get<SavedResume>(`/resumes/${id}`);
  return data;
};

export const analyzeResume = async (id: string): Promise<SavedResume> => {
  const { data } = await api.post<SavedResume>(`/resumes/${id}/analyze`);
  return data;
};

export const getMatchScore = async (id: string): Promise<SavedResume> => {
  const { data } = await api.post<SavedResume>(`/resumes/${id}/match-score`);
  return data;
};

export const getGapAnalysis = async (id: string): Promise<SavedResume> => {
  const { data } = await api.post<SavedResume>(`/resumes/${id}/gap-analysis`);
  return data;
};

export const rewriteBullet = async (
  bulletPoint: string,
  jobDescription?: string
): Promise<BulletRewriteResult> => {
  const { data } = await api.post<BulletRewriteResult>("/resumes/rewrite-bullet", {
    bulletPoint,
    jobDescription: jobDescription || undefined,
  });
  return data;
};
export const deleteResume = async (id: string): Promise<void> => {
  await api.delete(`/resumes/${id}`);
};
export interface ConfirmedGap {
  text: string;
  kind: "skill" | "experience";
  detail?: string;
}

export const improveResume = async (
  id: string,
  confirmed: ConfirmedGap[]
): Promise<SavedResume> => {
  const { data } = await api.post<SavedResume>(`/resumes/${id}/improve`, { confirmed });
  return data;
};