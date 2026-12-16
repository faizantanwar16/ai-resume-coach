import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { improveResume } from "../services/resumeService";
import type { ConfirmedGap } from "../services/resumeService";
import type { GapAnalysis } from "../types/resume";
import Spinner from "./Spinner";
import { btnPrimary, input } from "../utils/ui";

interface Item {
  key: string;
  text: string;
  kind: "skill" | "experience";
}

const ImprovePanel = ({ resumeId, gaps }: { resumeId: string; gaps: GapAnalysis }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [details, setDetails] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const items: Item[] = [
    ...gaps.missingSkills.map((text, i) => ({ key: `s${i}`, text, kind: "skill" as const })),
    ...gaps.missingExperience.map((text, i) => ({
      key: `e${i}`,
      text,
      kind: "experience" as const,
    })),
  ];

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    const confirmed: ConfirmedGap[] = items
      .filter((item) => checked[item.key])
      .map((item) => ({
        text: item.text,
        kind: item.kind,
        detail: details[item.key]?.trim() || undefined,
      }));
    try {
      const improved = await improveResume(resumeId, confirmed);
      navigate(`/resumes/${improved._id}`);
      setOpen(false);
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || "Could not improve the resume. Try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <div className="border-t border-line pt-4">
        <button onClick={() => setOpen(true)} className={`${btnPrimary} w-full`}>
          Improve this resume
        </button>
        <p className="mt-2 text-xs text-muted">
          Creates a new, better-matched copy. Your original stays as it is.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 border-t border-line pt-4">
      <div>
        <h4 className="font-semibold">Which of these do you actually have?</h4>
        <p className="mt-1 text-sm text-muted">
          Tick only what is true. The new resume includes just what you confirm. Anything left
          unticked stays a gap, so build it first, then run this again.
        </p>
      </div>

      {items.length === 0 && (
        <p className="text-sm text-muted">
          No gaps to confirm. The resume will be reworded to match the job more closely.
        </p>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.key} className="rounded-xl border border-line p-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-accent"
                checked={!!checked[item.key]}
                onChange={(e) => setChecked((prev) => ({ ...prev, [item.key]: e.target.checked }))}
              />
              <span className="text-sm">
                <span className="font-medium">{item.text}</span>
                <span className="ml-2 text-xs text-muted">
                  {item.kind === "skill" ? "skill" : "experience"}
                </span>
              </span>
            </label>
            {checked[item.key] && (
              <input
                className={`${input} mt-3`}
                placeholder="How did you use it? One line, e.g. ran my project with Docker Compose"
                value={details[item.key] ?? ""}
                onChange={(e) => setDetails((prev) => ({ ...prev, [item.key]: e.target.value }))}
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button onClick={handleSubmit} disabled={loading} className={`${btnPrimary} flex-1`}>
          Generate improved resume
        </button>
        <button
          onClick={() => setOpen(false)}
          disabled={loading}
          className="text-sm font-medium text-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>

      {loading &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/85 px-5 backdrop-blur">
            <div className="w-full max-w-sm rounded-3xl border border-line bg-white p-8 text-center shadow-xl shadow-indigo-100">
              <Spinner className="mx-auto h-10 w-10 text-accent" />
              <h2 className="mt-5 text-xl font-extrabold tracking-tight">Improving your resume</h2>
              <p className="mt-2 text-sm text-muted">
                Rewriting it, then scoring the new version. This takes 20 to 30 seconds.
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ImprovePanel;