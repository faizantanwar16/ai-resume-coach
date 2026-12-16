import api from "./api";
import type { ProfileData } from "../types/resume";

export const emptyProfile: ProfileData = {
  personalInfo: { name: "", email: "", phone: "", location: "", linkedin: "", github: "" },
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
};

// The server returns extra fields (ids, timestamps). Keep only what the app uses.
const normalize = (raw: Partial<ProfileData>): ProfileData => ({
  personalInfo: {
    name: raw.personalInfo?.name ?? "",
    email: raw.personalInfo?.email ?? "",
    phone: raw.personalInfo?.phone ?? "",
    location: raw.personalInfo?.location ?? "",
    linkedin: raw.personalInfo?.linkedin ?? "",
    github: raw.personalInfo?.github ?? "",
  },
  experience: (raw.experience ?? []).map((e) => ({
    company: e.company ?? "",
    role: e.role ?? "",
    startDate: e.startDate ?? "",
    endDate: e.endDate ?? "",
    bullets: e.bullets?.length ? e.bullets : [""],
  })),
  education: (raw.education ?? []).map((e) => ({
    institution: e.institution ?? "",
    degree: e.degree ?? "",
    startDate: e.startDate ?? "",
    endDate: e.endDate ?? "",
  })),
  skills: raw.skills ?? [],
  projects: (raw.projects ?? []).map((p) => ({
    name: p.name ?? "",
    description: p.description ?? "",
    techStack: p.techStack ?? [],
    link: p.link ?? "",
  })),
  certifications: raw.certifications ?? [],
});

export const getProfile = async (): Promise<ProfileData | null> => {
  const { data } = await api.get<Partial<ProfileData> | null>("/profile");
  return data ? normalize(data) : null;
};

export const saveProfile = async (profile: ProfileData): Promise<ProfileData> => {
  const { data } = await api.put<Partial<ProfileData>>("/profile", profile);
  return normalize(data);
};