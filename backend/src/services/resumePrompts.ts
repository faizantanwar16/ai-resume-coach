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