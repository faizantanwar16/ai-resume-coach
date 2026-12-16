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
export const buildResumeAnalysisPrompt = (resumeContent: string): string => {
  return `You are an expert resume reviewer and career coach. Analyze the following resume and provide structured, honest, actionable feedback.

RESUME CONTENT:
${resumeContent}

Evaluate the resume on:
1. Clarity — is it easy to read and understand quickly?
2. Impact — do bullet points show measurable achievements, not just duties?
3. Formatting — is it well-structured and ATS-friendly?

Respond with a JSON object in exactly this shape:
{
  "overallScore": <number 0-100>,
  "clarity": { "score": <number 0-100>, "feedback": "<1-2 sentence feedback>" },
  "impact": { "score": <number 0-100>, "feedback": "<1-2 sentence feedback>" },
  "formatting": { "score": <number 0-100>, "feedback": "<1-2 sentence feedback>" },
  "strengths": ["<specific strength>", "<specific strength>"],
  "weaknesses": ["<specific weakness>", "<specific weakness>"],
  "suggestions": ["<specific actionable suggestion>", "<specific actionable suggestion>"]
}

Be honest and specific — reference actual content from the resume, not generic advice.`;
};
export const buildJobMatchPrompt = (resumeContent: string, jobDescription: string): string => {
  return `You are an expert recruiter and ATS specialist. Compare the resume below against the job description and score how well they match.

RESUME:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

Respond with a JSON object in exactly this shape:
{
  "matchScore": <number 0-100>,
  "matchedKeywords": ["<keyword found in both resume and JD>"],
  "missingKeywords": ["<important keyword from JD not found in resume>"],
  "summary": "<2-3 sentence honest assessment of overall fit>"
}

Be specific and reference actual terms from both documents. Do not inflate the score to be encouraging. Be accurate.`;
};

export const buildGapAnalysisPrompt = (resumeContent: string, jobDescription: string): string => {
  return `You are a career coach specializing in helping candidates close skill gaps. Compare the resume against the job description and identify what's missing.

RESUME:
${resumeContent}

JOB DESCRIPTION:
${jobDescription}

Respond with a JSON object in exactly this shape:
{
  "missingSkills": ["<specific skill/tool the JD wants but resume doesn't show>"],
  "missingExperience": ["<type of experience the JD wants but resume lacks>"],
  "recommendations": ["<specific actionable step to close a gap, e.g. a project idea or certification>"]
}

Be specific and practical. Focus on gaps that would genuinely matter to a hiring manager for this role.`;
};

export const buildBulletRewritePrompt = (bulletPoint: string, jobDescription?: string): string => {
  return `You are an expert resume writer. Rewrite the following resume bullet point to be more impactful. Use strong action verbs, quantify results where plausible, and focus on achievement over duty.

ORIGINAL BULLET POINT:
${bulletPoint}

${jobDescription ? `TARGET JOB DESCRIPTION (tailor keywords and emphasis to this):\n${jobDescription}\n` : ""}
Respond with a JSON object in exactly this shape:
{
  "original": "<the original bullet point>",
  "rewrites": ["<rewrite option 1>", "<rewrite option 2>", "<rewrite option 3>"]
}

Provide 3 distinct rewrites with different emphasis and phrasing. Do not invent specific numbers. If you add a metric, use a placeholder like "[X]%" unless the original already implies a real number.`;
};
export interface ConfirmedGap {
  text: string;
  kind: "skill" | "experience";
  detail?: string;
}

export const buildImproveResumePrompt = (
  resumeData: Partial<IResume>,
  currentContent: string,
  jobDescription: string,
  confirmed: ConfirmedGap[]
): string => {
  const today = new Date().toDateString();
  const confirmedText = confirmed.length
    ? confirmed
        .map((c) => `- ${c.text} (${c.kind})${c.detail ? `: ${c.detail}` : ""}`)
        .join("\n")
    : "None";

  return `You are an expert resume writer. Improve the resume below so it matches the target job description as closely as the candidate's REAL background allows.

Today's date is ${today}. Treat dates before today as the past.

CANDIDATE DATA:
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

CURRENT RESUME TEXT:
${currentContent}

TARGET JOB DESCRIPTION:
${jobDescription}

ADDITIONAL SKILLS AND EXPERIENCE THE CANDIDATE CONFIRMED THEY HAVE:
${confirmedText}

RULES:
1. Use ONLY the candidate data above and the confirmed additions. Never add any skill, tool, company, or experience that is not listed there.
2. Work each confirmed addition in naturally: in the skills section, and in a relevant bullet, project line, or the summary. If the candidate gave detail for it, base the wording on that detail.
3. Mirror the job description's keywords and phrasing wherever the candidate truthfully has the skill.
4. Rewrite weak bullet points with strong action verbs. Do not invent numbers. Where a metric would help, use a placeholder like [X]% for the candidate to fill in.
5. Write a 2-3 sentence summary tailored to this job.
6. Format as plain text. First line: the candidate's full name. Second line: contact details separated by " | ". Then these section headings in capitals, each on its own line: SUMMARY, SKILLS, EXPERIENCE, PROJECTS, EDUCATION, CERTIFICATIONS. Bullet points start with "- ".
7. Output only the resume. No commentary, notes, or explanation.

Write the improved resume now.`;
};