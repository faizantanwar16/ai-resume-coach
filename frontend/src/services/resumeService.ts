import api from "./api";
import type { ResumeFormData } from "../types/resume";

export const generateResume = async (data: ResumeFormData) => {
  const { data: resume } = await api.post("/resumes/generate", data);
  return resume;
};

export const getMyResumes = async () => {
  const { data } = await api.get("/resumes");
  return data;
};