import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import Spinner from "../components/Spinner";
import { generateResume } from "../services/resumeService";
import { getProfile } from "../services/profileService";
import type { ProfileData } from "../types/resume";
import { btnPrimary, input } from "../utils/ui";

const isReady = (p: ProfileData) =>
  !!p.personalInfo.name.trim() &&
  !!p.personalInfo.email.trim() &&
  p.experience.length + p.education.length + p.projects.length > 0;

const titleFromJob = (jobDescription: string) => {
  const first =
    jobDescription
      .split("\n")
      .map((line) => line.trim())
      .find(Boolean) ?? "";
  if (!first) return "Tailored resume";
  return first.length > 70 ? first.slice(0, 70).trimEnd() : first;
};

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [jobDescription, setJobDescription] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch(() => setError("Could not load your profile. Refresh and try again."))
      .finally(() => setProfileLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError("");
    setLoading(true);
    try {
      const resume = await generateResume({
        title: title.trim() || titleFromJob(jobDescription),
        ...profile,
        jobDescription,
      });
      navigate(`/resumes/${resume._id}`);
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || "Could not generate your resume. Try again.");
      setLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="h-36 animate-pulse rounded-3xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!profile || !isReady(profile)) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader
          title="New resume"
          subtitle="One quick step first: tell us about yourself, and you will not have to again."
        />
        <Reveal>
          <div className="rounded-3xl border border-dashed border-accent/40 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-bold tracking-tight">Set up your profile first</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Add your name, email, and at least one experience, project, or education entry. After
              that, a new resume only needs a job description.
            </p>
            {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
            <Link to="/profile" className={`${btnPrimary} mt-6 px-6 py-3`}>
              Set up my profile
            </Link>
          </div>
        </Reveal>
      </div>
    );
  }

  const stats = [
    `${profile.experience.length} experience`,
    `${profile.education.length} education`,
    `${profile.projects.length} projects`,
    `${profile.skills.length} skills`,
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="New resume"
        subtitle="Paste the job description. Your resume is written from your saved profile."
      />

      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5">
          <div>
            <p className="font-bold tracking-tight">{profile.personalInfo.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {stats.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <Link to="/profile" className="text-sm font-semibold text-accent hover:underline">
            Edit profile
          </Link>
        </div>
      </Reveal>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Reveal>
          <section className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-sm">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Job description</span>
              <textarea
                className={`${input} h-56`}
                placeholder="Paste the full job post here"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">
                Resume title <span className="font-normal text-muted">(optional)</span>
              </span>
              <input
                className={input}
                placeholder="Defaults to the first line of the job description"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
          </section>
        </Reveal>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/90 p-4 shadow-lg shadow-indigo-100 backdrop-blur">
          <p className="text-sm text-muted">Your resume is written in about 15 seconds.</p>
          <button type="submit" disabled={loading} className={`${btnPrimary} px-6 py-3 text-base`}>
            Generate tailored resume
          </button>
        </div>
      </form>

      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/85 px-5 backdrop-blur">
          <div className="w-full max-w-sm rounded-3xl border border-line bg-white p-8 text-center shadow-xl shadow-indigo-100">
            <Spinner className="mx-auto h-10 w-10 text-accent" />
            <h2 className="mt-5 text-xl font-extrabold tracking-tight">Writing your resume</h2>
            <p className="mt-2 text-sm text-muted">
              Matching your experience to the job description. This takes 10 to 20 seconds.
            </p>
            <div className="mt-6 h-2 animate-pulse rounded-full bg-accent-soft">
              <div className="h-2 w-2/3 rounded-full bg-accent" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeBuilder;