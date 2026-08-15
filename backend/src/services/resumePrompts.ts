import { IResume } from "../models/Resume";

export const buildResumeGenerationPrompt = (
  resumeData: Partial<IResume>,
  jobDescription: string
): string => {
  return `You are an expert resume writer and career coach. Generate a tailored, ATS-friendly resume based on the candidate's information below, optimized specifically for the target job description.

CANDIDATE INFORMATION:
Name: ${resumeData.personalInfo?.name}
Email: ${resumeData.personalInfo?.email}
Phone: ${resumeData.personalInfo?.phone || "N/A"}
Location: ${resumeData.personalInfo?.location || "N/A"}
LinkedIn: ${resumeData.personalInfo?.linkedin || "N/A"}
GitHub: ${resumeData.personalInfo?.github || "N/A"}

EXPERIENCE:
${JSON.stringify(resumeData.experience, null, 2)}

EDUCATION:
${JSON.stringify(resumeData.education, null, 2)}

SKILLS:
${resumeData.skills?.join(", ")}

PROJECTS:
${JSON.stringify(resumeData.projects, null, 2)}

CERTIFICATIONS:
${resumeData.certifications?.join(", ") || "None"}

TARGET JOB DESCRIPTION:
${jobDescription}

INSTRUCTIONS:
1. Write a compelling 2-3 sentence professional summary tailored to this specific job.
2. Rewrite experience bullet points to emphasize achievements and keywords relevant to the job description. Use strong action verbs and quantify impact where possible.
3. Reorder/prioritize skills to match what the job description emphasizes most.
4. Keep all information truthful — do not invent experience, companies, or skills not provided above.
5. Format the output as clean, well-structured plain text organized into clear sections (SUMMARY, EXPERIENCE, EDUCATION, SKILLS, PROJECTS, CERTIFICATIONS).
6. Do not include any commentary, explanation, or notes outside the resume content itself.

Generate the tailored resume now.`;
};