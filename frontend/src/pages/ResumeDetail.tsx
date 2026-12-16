import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import ImprovePanel from "../components/ImprovePanel";
import axios from "axios";
import {
  getResumeById,
  analyzeResume,
  getMatchScore,
  getGapAnalysis,
} from "../services/resumeService";
import type { SavedResume } from "../types/resume";
import { exportResumePdf } from "../utils/exportResumePdf";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import ScoreRing from "../components/ScoreRing";
import ScoreBar from "../components/ScoreBar";
import Spinner from "../components/Spinner";

type Action = "analyze" | "match" | "gap";

const resultCard = "rounded-2xl border border-line bg-white p-5 shadow-sm";

const ToolButton = ({
  title,
  text,
  done,
  busy,
  disabled,
  onClick,
}: {
  title: string;
  text: string;
  done: boolean;
  busy: boolean;
  disabled: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="flex w-full items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 text-left transition-colors hover:border-accent/40 hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
  >
    <span>
      <span className="block text-sm font-semibold">{title}</span>
      <span className="block text-xs text-muted">{text}</span>
    </span>
    <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-accent">
      {busy ? (
        <>
          <Spinner /> Working
        </>
      ) : done ? (
        "Run again"
      ) : (
        "Run"
      )}
    </span>
  </button>
);

const Bullets = ({ title, items, dot }: { title: string; items: string[]; dot: string }) =>
  items.length === 0 ? null : (
    <div>
      <h4 className="mb-2 text-sm font-semibold">{title}</h4>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-slate-700">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );

const Chips = ({ items, className }: { items: string[]; className: string }) =>
  items.length === 0 ? null : (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span key={i} className={`rounded-full px-3 py-1 text-xs font-semibold ${className}`}>
          {item}
        </span>
      ))}
    </div>
  );

const headerButton =
  "rounded-lg border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10";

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
      .catch(() => setError("Could not load this resume."))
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
      setError(message || "Something went wrong. Try again.");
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl bg-white" />
        <div className="h-96 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 text-center">
        <p className="text-red-600">{error || "Resume not found."}</p>
        <Link to="/dashboard" className="mt-3 inline-block font-semibold text-accent hover:underline">
          Back to my resumes
        </Link>
      </div>
    );
  }

  const a = resume.analysis;
  const m = resume.jobMatch;
  const g = resume.gapAnalysis;
  const hasAnalysis = a?.overallScore !== undefined;
  const hasMatch = m?.matchScore !== undefined;
  const hasGap =
    !!g && g.missingSkills.length + g.missingExperience.length + g.recommendations.length > 0;

  const actions: ReactNode = (
    <>
      <button onClick={copyResume} className={headerButton}>
        {copied ? "Copied" : "Copy text"}
      </button>
      <button
        onClick={() => exportResumePdf(resume.generatedContent ?? "", resume.title)}
        className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-accent transition-transform hover:scale-105"
      >
        Download PDF
      </button>
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        back={
          <Link to="/dashboard" className="hover:text-white">
            ← My resumes
          </Link>
        }
        title={resume.title}
        subtitle={`Created ${new Date(resume.createdAt).toLocaleDateString()}`}
        action={actions}
      />

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <section className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
              {resume.generatedContent}
            </pre>
            {resume.jobDescription && (
              <details className="mt-6 border-t border-line pt-4 text-sm">
                <summary className="cursor-pointer font-medium text-muted hover:text-ink">
                  Target job description
                </summary>
                <p className="mt-3 whitespace-pre-wrap text-slate-700">{resume.jobDescription}</p>
              </details>
            )}
          </section>
        </Reveal>

        <aside className="space-y-4 lg:col-span-2">
          <Reveal delay={100}>
            <div className={`${resultCard} space-y-2.5`}>
              <h2 className="mb-1 text-lg font-bold tracking-tight">AI tools</h2>
              <ToolButton
                title="Resume analysis"
                text="Clarity, impact, and formatting"
                done={hasAnalysis}
                busy={busy === "analyze"}
                disabled={busy !== null}
                onClick={() => run("analyze", analyzeResume)}
              />
              <ToolButton
                title="Job match score"
                text="How well it fits the job"
                done={hasMatch}
                busy={busy === "match"}
                disabled={busy !== null}
                onClick={() => run("match", getMatchScore)}
              />
              <ToolButton
                title="Gap analysis"
                text="Skills the job wants that are missing"
                done={hasGap}
                busy={busy === "gap"}
                disabled={busy !== null}
                onClick={() => run("gap", getGapAnalysis)}
              />
            </div>
          </Reveal>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {hasMatch && m && (
            <Reveal>
              <div className={`${resultCard} space-y-4`}>
                <div className="flex items-center gap-4">
                  <ScoreRing key={m.matchScore} score={m.matchScore ?? 0} label="match" />
                  <div>
                    <h3 className="font-bold tracking-tight">Job match</h3>
                    {m.summary && <p className="mt-1 text-sm text-muted">{m.summary}</p>}
                  </div>
                </div>
                <Chips items={m.matchedKeywords} className="bg-green-100 text-green-700" />
                <Chips items={m.missingKeywords} className="bg-amber-100 text-amber-800" />
              </div>
            </Reveal>
          )}

          {hasAnalysis && a && (
            <Reveal>
              <div className={`${resultCard} space-y-5`}>
                <div className="flex items-center gap-4">
                  <ScoreRing key={a.overallScore} score={a.overallScore ?? 0} label="overall" />
                  <div>
                    <h3 className="font-bold tracking-tight">Resume analysis</h3>
                    <p className="mt-1 text-sm text-muted">Scored out of 100.</p>
                  </div>
                </div>
                {a.clarity && (
                  <ScoreBar label="Clarity" score={a.clarity.score} feedback={a.clarity.feedback} />
                )}
                {a.impact && (
                  <ScoreBar label="Impact" score={a.impact.score} feedback={a.impact.feedback} />
                )}
                {a.formatting && (
                  <ScoreBar
                    label="Formatting"
                    score={a.formatting.score}
                    feedback={a.formatting.feedback}
                  />
                )}
                <Bullets title="Strengths" items={a.strengths} dot="bg-green-500" />
                <Bullets title="Weaknesses" items={a.weaknesses} dot="bg-amber-500" />
                <Bullets title="Suggestions" items={a.suggestions} dot="bg-accent" />
              </div>
            </Reveal>
          )}

          {hasGap && g && (
            <Reveal>
              <div className={`${resultCard} space-y-4`}>
                <h3 className="font-bold tracking-tight">Gap analysis</h3>
                {g.missingSkills.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">Missing skills</h4>
                    <Chips items={g.missingSkills} className="bg-amber-100 text-amber-800" />
                  </div>
                )}
                <Bullets title="Missing experience" items={g.missingExperience} dot="bg-amber-500" />
                                <Bullets title="Recommendations" items={g.recommendations} dot="bg-accent" />
                <ImprovePanel resumeId={resume._id} gaps={g} />
              </div>
            </Reveal>
          )}
        </aside>
      </div>
    </div>
  );
};

export default ResumeDetail;