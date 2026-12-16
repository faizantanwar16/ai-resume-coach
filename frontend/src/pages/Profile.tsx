import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import ProfileForm from "../components/ProfileForm";
import Spinner from "../components/Spinner";
import { getProfile, saveProfile, emptyProfile } from "../services/profileService";
import { useAuthStore } from "../store/authStore";
import type { ProfileData } from "../types/resume";
import { btnPrimary } from "../utils/ui";

// Drop blank rows and empty bullets before saving
const cleanProfile = (p: ProfileData): ProfileData => ({
  personalInfo: {
    name: p.personalInfo.name.trim(),
    email: p.personalInfo.email.trim(),
    phone: p.personalInfo.phone.trim(),
    location: p.personalInfo.location.trim(),
    linkedin: p.personalInfo.linkedin.trim(),
    github: p.personalInfo.github.trim(),
  },
  experience: p.experience
    .map((e) => ({
      company: e.company.trim(),
      role: e.role.trim(),
      startDate: e.startDate.trim(),
      endDate: e.endDate.trim(),
      bullets: e.bullets.map((b) => b.trim()).filter(Boolean),
    }))
    .filter((e) => e.company || e.role),
  education: p.education
    .map((e) => ({
      institution: e.institution.trim(),
      degree: e.degree.trim(),
      startDate: e.startDate.trim(),
      endDate: e.endDate.trim(),
    }))
    .filter((e) => e.institution || e.degree),
  skills: p.skills,
  projects: p.projects
    .map((pr) => ({
      name: pr.name.trim(),
      description: pr.description.trim(),
      techStack: pr.techStack.map((t) => t.trim()).filter(Boolean),
      link: (pr.link ?? "").trim(),
    }))
    .filter((pr) => pr.name || pr.description),
  certifications: p.certifications,
});

const Profile = () => {
  const user = useAuthStore((state) => state.user);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getProfile()
      .then((p) =>
        setProfile(
          p ?? {
            ...emptyProfile,
            personalInfo: {
              ...emptyProfile.personalInfo,
              name: user?.name ?? "",
              email: user?.email ?? "",
            },
          }
        )
      )
      .catch(() => setError("Could not load your profile. Refresh and try again."));
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      setProfile(await saveProfile(cleanProfile(profile)));
      setSaved(true);
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || "Could not save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Your profile"
        subtitle="Fill this in once. Every resume you generate starts from it."
      />

      {!profile && !error && (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl border border-line bg-white" />
          ))}
        </div>
      )}

      {profile && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <ProfileForm
            value={profile}
            onChange={(next) => {
              setProfile(next);
              setSaved(false);
            }}
          />

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/90 p-4 shadow-lg shadow-indigo-100 backdrop-blur">
            {saved ? (
              <p className="text-sm font-medium text-green-700">
                Saved.{" "}
                <Link to="/builder" className="underline">
                  Generate a resume
                </Link>
              </p>
            ) : (
              <p className="text-sm text-muted">Your changes are saved only when you press Save.</p>
            )}
            <button type="submit" disabled={saving} className={`${btnPrimary} gap-2 px-6 py-3`}>
              {saving && <Spinner />}
              {saving ? "Saving..." : "Save profile"}
            </button>
          </div>
        </form>
      )}

      {!profile && error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
};

export default Profile;