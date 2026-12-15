import { useState } from "react";
import axios from "axios";
import { rewriteBullet } from "../services/resumeService";
import type { BulletRewriteResult } from "../types/resume";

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
      setError(message || "Failed to rewrite bullet point");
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
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bullet Point Rewriter</h1>
        <p className="text-sm text-gray-600">
          Paste a weak bullet point and get stronger versions. Add a job description to tailor
          the wording.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          className="w-full border rounded px-3 py-2 h-24"
          placeholder="e.g. Worked on backend APIs"
          value={bullet}
          onChange={(e) => setBullet(e.target.value)}
          required
        />
        <textarea
          className="w-full border rounded px-3 py-2 h-32"
          placeholder="Job description (optional)"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Rewriting..." : "Rewrite bullet point"}
        </button>
      </form>

      {error && <p className="text-red-500">{error}</p>}

      {result && (
        <div className="space-y-3">
          {result.rewrites.map((text, i) => (
            <div key={i} className="border rounded bg-white p-4 flex items-start justify-between gap-4">
              <p className="text-sm text-gray-800">{text}</p>
              <button
                onClick={() => copy(text, i)}
                className="text-sm text-blue-600 hover:underline shrink-0"
              >
                {copiedIndex === i ? "Copied" : "Copy"}
              </button>
            </div>
          ))}
          <p className="text-xs text-gray-500">
            Replace any [X] placeholders with your real numbers before using a rewrite.
          </p>
        </div>
      )}
    </div>
  );
};

export default BulletRewriter;