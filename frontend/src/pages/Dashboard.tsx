import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyResumes, deleteResume } from "../services/resumeService";
import type { SavedResume } from "../types/resume";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import { btnPrimary } from "../utils/ui";

const Stat = ({
  label,
  value,
  suffix = "",
  ready,
}: {
  label: string;
  value: number | null;
  suffix?: string;
  ready: boolean;
}) => (
  <div className="rounded-2xl border border-line bg-white p-5">
    <p className="text-sm text-muted">{label}</p>
    <p className="mt-1 text-3xl font-extrabold tracking-tight">
      {value === null ? (
        "-"
      ) : (
        <>
          <CountUp to={value} start={ready} />
          {suffix}
        </>
      )}
    </p>
  </div>
);

const Dashboard = () => {
  const [resumes, setResumes] = useState<SavedResume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyResumes()
      .then(setResumes)
      .catch(() => setError("Could not load your resumes. Check your connection and refresh."))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return;
    try {
      await deleteResume(id);
      setResumes((prev) => prev.filter((r) => r._id !== id));
    } catch {
      setError("Could not delete that resume. Try again.");
    }
  };

  const scores = resumes
    .map((r) => r.jobMatch?.matchScore)
    .filter((s): s is number => s !== undefined);
  const best = scores.length ? Math.max(...scores) : null;
  const analyzed = resumes.filter((r) => r.analysis?.overallScore !== undefined).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My resumes"
        subtitle="Every resume you have tailored, with its scores."
        action={
          <Link
            to="/builder"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-accent transition-transform hover:scale-105"
          >
            New resume
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Resumes" value={resumes.length} ready={!loading} />
        <Stat label="Best match" value={best} suffix="%" ready={!loading} />
        <Stat label="Analyzed" value={analyzed} ready={!loading} />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl border border-line bg-white" />
          ))}
        </div>
      )}

      {!loading && !error && resumes.length === 0 && (
        <Reveal>
          <div className="rounded-3xl border border-dashed border-accent/40 bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-bold tracking-tight">No resumes yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
              Add your experience and a job description, and your first tailored resume is ready
              in about 15 seconds.
            </p>
            <Link to="/builder" className={`${btnPrimary} mt-6 px-6 py-3`}>
              Build my first resume
            </Link>
          </div>
        </Reveal>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {resumes.map((r, i) => {
          const g = r.gapAnalysis;
          const hasGap =
            !!g && g.missingSkills.length + g.missingExperience.length + g.recommendations.length > 0;
          const hasAnyResult = r.analysis?.overallScore !== undefined || hasGap;

          return (
            <Reveal key={r._id} delay={i * 80}>
              <div className="relative h-full rounded-2xl border border-line bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-lg hover:shadow-indigo-100">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    to={`/resumes/${r._id}`}
                    className="min-w-0 after:absolute after:inset-0 after:rounded-2xl"
                  >
                    <h2 className="truncate text-lg font-bold tracking-tight">{r.title}</h2>
                    <p className="mt-0.5 text-sm text-muted">
                      Created {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </Link>
                  {r.jobMatch?.matchScore !== undefined && (
                    <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">
                      {r.jobMatch.matchScore}% match
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {r.analysis?.overallScore !== undefined && (
                      <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                        Analyzed
                      </span>
                    )}
                    {hasGap && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                        Gaps checked
                      </span>
                    )}
                    {!hasAnyResult && (
                      <span className="text-xs text-muted">Open it to run the AI tools</span>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(r._id, r.title)}
                    className="relative z-10 text-sm font-medium text-muted transition-colors hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;