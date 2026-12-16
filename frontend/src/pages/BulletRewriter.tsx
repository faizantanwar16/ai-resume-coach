import { useState } from "react";
import axios from "axios";
import { rewriteBullet } from "../services/resumeService";
import type { BulletRewriteResult } from "../types/resume";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import Spinner from "../components/Spinner";
import { btnPrimary, input } from "../utils/ui";

const BulletRewriter = () => {
  const [bullet, setBullet] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<BulletRewriteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      setResult(await rewriteBullet(bullet, jobDescription));
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || "Could not rewrite that line. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const copy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Bullet point rewriter"
        subtitle="Paste a weak line and get three stronger versions. Add a job description to match its wording."
      />

      <Reveal>
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-sm"
        >
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Your bullet point</span>
            <textarea
              className={`${input} h-24`}
              placeholder="e.g. Worked on backend APIs"
              value={bullet}
              onChange={(e) => setBullet(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">
              Job description <span className="font-normal text-muted">(optional)</span>
            </span>
            <textarea
              className={`${input} h-32`}
              placeholder="Paste the job description to tailor the keywords"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </label>
          <button type="submit" disabled={loading} className={`${btnPrimary} gap-2 px-6 py-3`}>
            {loading && <Spinner />}
            {loading ? "Rewriting..." : "Rewrite bullet point"}
          </button>
        </form>
      </Reveal>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl border border-line bg-white" />
          ))}
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white/60 px-5 py-4 text-sm text-muted">
            <span className="mr-2 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
              Before
            </span>
            <span className="line-through">{result.original}</span>
          </div>
          {result.rewrites.map((text, i) => (
            <Reveal key={i} delay={i * 120}>
              <div className="flex items-start justify-between gap-4 rounded-2xl border border-accent/20 bg-white p-5 shadow-sm">
                <div>
                  <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                    Version {i + 1}
                  </span>
                  <p className="mt-3 font-medium">{text}</p>
                </div>
                <button
                  onClick={() => copy(text, i)}
                  className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft"
                >
                  {copiedIndex === i ? "Copied" : "Copy"}
                </button>
              </div>
            </Reveal>
          ))}
          <p className="text-sm text-muted">
            Replace any [X] with your real numbers before using a version.
          </p>
        </div>
      )}
    </div>
  );
};

export default BulletRewriter;