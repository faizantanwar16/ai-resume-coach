import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { exportResumePdf } from "../utils/exportResumePdf";

import axios from "axios";
import {
  getResumeById,
  analyzeResume,
  getMatchScore,
  getGapAnalysis,
} from "../services/resumeService";
import type { SavedResume } from "../types/resume";

type Action = "analyze" | "match" | "gap";

const ScoreRow = ({
  label,
  score,
  feedback,
}: {
  label: string;
  score: number;
  feedback: string;
}) => (
  <div className="space-y-1">
    <div className="flex justify-between text-sm">
      <span className="font-medium">{label}</span>
      <span>{score}/100</span>
    </div>
    <div className="h-2 bg-gray-200 rounded">
      <div className="h-2 bg-green-600 rounded" style={{ width: `${score}%` }} />
    </div>
    <p className="text-sm text-gray-600">{feedback}</p>
  </div>
);

const BulletList = ({ title, items }: { title: string; items: string[] }) =>
  items.length === 0 ? null : (
    <div>
      <h4 className="font-medium text-sm mb-1">{title}</h4>
      <ul className="list-disc pl-5 text-sm space-y-1 text-gray-700">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );

const ResumeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [resume, setResume] = useState<SavedResume | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    getResumeById(id)
      .then(setResume)
      .catch(() => setError("Could not load this resume"))
      .finally(() => setLoading(false));
  }, [id]);

  const run = async (action: Action, fn: (id: string) => Promise<SavedResume>) => {
    if (!id) return;
    setBusy(action);
    setError("");
    try {
      setResume(await fn(id));
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  const copyResume = async () => {
    if (!resume?.generatedContent) return;
    await navigator.clipboard.writeText(resume.generatedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) return <p className="p-6 text-gray-600">Loading...</p>;
  if (!resume) {
    return (
      <div className="p-6">
        <p className="text-red-500">{error || "Resume not found"}</p>
        <Link to="/dashboard" className="text-blue-600 hover:underline">
          Back to My Resumes
        </Link>
      </div>
    );
  }

  const a = resume.analysis;
  const m = resume.jobMatch;
  const g = resume.gapAnalysis;
  const hasGap =
    !!g &&
    g.missingSkills.length + g.missingExperience.length + g.recommendations.length > 0;

  const buttonClass =
    "bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50";

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <Link to="/dashboard" className="text-sm text-blue-600 hover:underline">
          ← My Resumes
        </Link>
        <h1 className="text-2xl font-bold mt-1">{resume.title}</h1>
      </div>

      <section className="border rounded bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Generated Resume</h2>
                   <div className="flex items-center gap-4">
            <button onClick={copyResume} className="text-sm text-blue-600 hover:underline">
              {copied ? "Copied" : "Copy text"}
            </button>
            <button
              onClick={() => exportResumePdf(resume.generatedContent ?? "", resume.title)}
              className="text-sm text-blue-600 hover:underline"
            >
              Download PDF
            </button>
          </div>
        </div>
        <pre className="whitespace-pre-wrap text-sm bg-gray-50 border rounded p-4">
          {resume.generatedContent}
        </pre>
        {resume.jobDescription && (
          <details className="text-sm">
            <summary className="cursor-pointer text-gray-600">Target job description</summary>
            <p className="mt-2 whitespace-pre-wrap text-gray-700">{resume.jobDescription}</p>
          </details>
        )}
      </section>

      <section className="flex flex-wrap gap-3">
        <button
          className={buttonClass}
          disabled={busy !== null}
          onClick={() => run("analyze", analyzeResume)}
        >
          {busy === "analyze" ? "Analyzing..." : "Analyze resume"}
        </button>
        <button
          className={buttonClass}
          disabled={busy !== null}
          onClick={() => run("match", getMatchScore)}
        >
          {busy === "match" ? "Scoring..." : "Job match score"}
        </button>
        <button
          className={buttonClass}
          disabled={busy !== null}
          onClick={() => run("gap", getGapAnalysis)}
        >
          {busy === "gap" ? "Analyzing gaps..." : "Gap analysis"}
        </button>
      </section>

      {error && <p className="text-red-500">{error}</p>}

      {a?.overallScore !== undefined && (
        <section className="border rounded bg-white p-4 space-y-4">
          <h2 className="font-semibold">
            Resume Analysis{" "}
            <span className="text-green-700">{a.overallScore}/100</span>
          </h2>
          {a.clarity && (
            <ScoreRow label="Clarity" score={a.clarity.score} feedback={a.clarity.feedback} />
          )}
          {a.impact && (
            <ScoreRow label="Impact" score={a.impact.score} feedback={a.impact.feedback} />
          )}
          {a.formatting && (
            <ScoreRow
              label="Formatting"
              score={a.formatting.score}
              feedback={a.formatting.feedback}
            />
          )}
          <BulletList title="Strengths" items={a.strengths} />
          <BulletList title="Weaknesses" items={a.weaknesses} />
          <BulletList title="Suggestions" items={a.suggestions} />
        </section>
      )}

      {m?.matchScore !== undefined && (
        <section className="border rounded bg-white p-4 space-y-3">
          <h2 className="font-semibold">
            Job Match <span className="text-green-700">{m.matchScore}%</span>
          </h2>
          {m.summary && <p className="text-sm text-gray-700">{m.summary}</p>}
          {m.matchedKeywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {m.matchedKeywords.map((k, i) => (
                <span key={i} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                  {k}
                </span>
              ))}
            </div>
          )}
          {m.missingKeywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {m.missingKeywords.map((k, i) => (
                <span key={i} className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                  {k}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {hasGap && g && (
        <section className="border rounded bg-white p-4 space-y-4">
          <h2 className="font-semibold">Gap Analysis</h2>
          <BulletList title="Missing skills" items={g.missingSkills} />
          <BulletList title="Missing experience" items={g.missingExperience} />
          <BulletList title="Recommendations" items={g.recommendations} />
        </section>
      )}
    </div>
  );
};

export default ResumeDetail;