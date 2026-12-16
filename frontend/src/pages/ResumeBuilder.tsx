import { useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import type { ResumeFormData } from "../types/resume";
import { generateResume } from "../services/resumeService";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import Spinner from "../components/Spinner";
import { btnPrimary, input } from "../utils/ui";

const emptyForm: ResumeFormData = {
  title: "",
  personalInfo: { name: "", email: "", phone: "", location: "", linkedin: "", github: "" },
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  jobDescription: "",
};

const addLink = "text-sm font-semibold text-accent hover:underline";
const removeLink = "text-sm font-medium text-muted transition-colors hover:text-red-600";
const subCard = "space-y-3 rounded-xl border border-line bg-surface p-4";

const Section = ({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <Reveal>
    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">{title}</h2>
          {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  </Reveal>
);

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block space-y-1.5">
    <span className="text-sm font-medium">{label}</span>
    {children}
  </label>
);

const ResumeBuilder = () => {
  const [form, setForm] = useState<ResumeFormData>(emptyForm);
  const [skillInput, setSkillInput] = useState("");
  const [certInput, setCertInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // --- Personal Info ---
  const updatePersonalInfo = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }));
  };

  // --- Experience ---
  const addExperience = () => {
    setForm((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { company: "", role: "", startDate: "", endDate: "", bullets: [""] },
      ],
    }));
  };

  const updateExperience = (index: number, field: string, value: string) => {
    setForm((prev) => {
      const updated = [...prev.experience];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, experience: updated };
    });
  };

  const updateExperienceBullet = (expIndex: number, bulletIndex: number, value: string) => {
    setForm((prev) => {
      const updated = [...prev.experience];
      const bullets = [...updated[expIndex].bullets];
      bullets[bulletIndex] = value;
      updated[expIndex] = { ...updated[expIndex], bullets };
      return { ...prev, experience: updated };
    });
  };

  const addBullet = (expIndex: number) => {
    setForm((prev) => {
      const updated = [...prev.experience];
      updated[expIndex] = {
        ...updated[expIndex],
        bullets: [...updated[expIndex].bullets, ""],
      };
      return { ...prev, experience: updated };
    });
  };

  const removeExperience = (index: number) => {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  // --- Education ---
  const addEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [...prev.education, { institution: "", degree: "", startDate: "", endDate: "" }],
    }));
  };

  const updateEducation = (index: number, field: string, value: string) => {
    setForm((prev) => {
      const updated = [...prev.education];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, education: updated };
    });
  };

  const removeEducation = (index: number) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  // --- Skills ---
  const addSkill = () => {
    if (!skillInput.trim()) return;
    setForm((prev) => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }));
    setSkillInput("");
  };

  const removeSkill = (index: number) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));
  };

  // --- Projects ---
  const addProject = () => {
    setForm((prev) => ({
      ...prev,
      projects: [...prev.projects, { name: "", description: "", techStack: [], link: "" }],
    }));
  };

  const updateProject = (index: number, field: string, value: string) => {
    setForm((prev) => {
      const updated = [...prev.projects];
      if (field === "techStack") {
        updated[index] = { ...updated[index], techStack: value.split(",").map((t) => t.trim()) };
      } else {
        updated[index] = { ...updated[index], [field]: value };
      }
      return { ...prev, projects: updated };
    });
  };

  const removeProject = (index: number) => {
    setForm((prev) => ({ ...prev, projects: prev.projects.filter((_, i) => i !== index) }));
  };

  // --- Certifications ---
  const addCert = () => {
    if (!certInput.trim()) return;
    setForm((prev) => ({ ...prev, certifications: [...prev.certifications, certInput.trim()] }));
    setCertInput("");
  };

  const removeCert = (index: number) => {
    setForm((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index),
    }));
  };

  // --- Submit ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const resume = await generateResume(form);
      navigate(`/resumes/${resume._id}`);
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || "Could not generate your resume. Try again.");
      setLoading(false);
    }
  };

  const chip =
    "flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Build your resume"
        subtitle="Fill in your details once, paste the job description, and get a resume written for that role."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Section title="Resume title" hint="Only you see this. It helps you find it later.">
          <input
            className={input}
            placeholder="e.g. SWE Intern - Google"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          />
        </Section>

        <Section title="Personal info">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input
                className={input}
                value={form.personalInfo.name}
                onChange={(e) => updatePersonalInfo("name", e.target.value)}
                required
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={input}
                value={form.personalInfo.email}
                onChange={(e) => updatePersonalInfo("email", e.target.value)}
                required
              />
            </Field>
            <Field label="Phone">
              <input
                className={input}
                value={form.personalInfo.phone}
                onChange={(e) => updatePersonalInfo("phone", e.target.value)}
              />
            </Field>
            <Field label="Location">
              <input
                className={input}
                value={form.personalInfo.location}
                onChange={(e) => updatePersonalInfo("location", e.target.value)}
              />
            </Field>
            <Field label="LinkedIn URL">
              <input
                className={input}
                value={form.personalInfo.linkedin}
                onChange={(e) => updatePersonalInfo("linkedin", e.target.value)}
              />
            </Field>
            <Field label="GitHub URL">
              <input
                className={input}
                value={form.personalInfo.github}
                onChange={(e) => updatePersonalInfo("github", e.target.value)}
              />
            </Field>
          </div>
        </Section>

        <Section
          title="Experience"
          hint="Internships and jobs. Describe what you did in plain words."
          action={
            <button type="button" onClick={addExperience} className={addLink}>
              + Add experience
            </button>
          }
        >
          {form.experience.length === 0 && (
            <p className="text-sm text-muted">No experience added yet.</p>
          )}
          <div className="space-y-4">
            {form.experience.map((exp, i) => (
              <div key={i} className={subCard}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Company">
                    <input
                      className={input}
                      value={exp.company}
                      onChange={(e) => updateExperience(i, "company", e.target.value)}
                    />
                  </Field>
                  <Field label="Role">
                    <input
                      className={input}
                      value={exp.role}
                      onChange={(e) => updateExperience(i, "role", e.target.value)}
                    />
                  </Field>
                  <Field label="Start date">
                    <input
                      className={input}
                      placeholder="Jan 2025"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(i, "startDate", e.target.value)}
                    />
                  </Field>
                  <Field label="End date">
                    <input
                      className={input}
                      placeholder="Jun 2025 or Present"
                      value={exp.endDate}
                      onChange={(e) => updateExperience(i, "endDate", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium">What you did</span>
                  {exp.bullets.map((bullet, bi) => (
                    <input
                      key={bi}
                      className={input}
                      placeholder="e.g. Built REST APIs with Node.js and Express"
                      value={bullet}
                      onChange={(e) => updateExperienceBullet(i, bi, e.target.value)}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => addBullet(i)} className={addLink}>
                    + Add another line
                  </button>
                  <button type="button" onClick={() => removeExperience(i)} className={removeLink}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Education"
          action={
            <button type="button" onClick={addEducation} className={addLink}>
              + Add education
            </button>
          }
        >
          {form.education.length === 0 && (
            <p className="text-sm text-muted">No education added yet.</p>
          )}
          <div className="space-y-4">
            {form.education.map((edu, i) => (
              <div key={i} className={subCard}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Institution">
                    <input
                      className={input}
                      value={edu.institution}
                      onChange={(e) => updateEducation(i, "institution", e.target.value)}
                    />
                  </Field>
                  <Field label="Degree">
                    <input
                      className={input}
                      value={edu.degree}
                      onChange={(e) => updateEducation(i, "degree", e.target.value)}
                    />
                  </Field>
                  <Field label="Start year">
                    <input
                      className={input}
                      value={edu.startDate}
                      onChange={(e) => updateEducation(i, "startDate", e.target.value)}
                    />
                  </Field>
                  <Field label="End year">
                    <input
                      className={input}
                      value={edu.endDate}
                      onChange={(e) => updateEducation(i, "endDate", e.target.value)}
                    />
                  </Field>
                </div>
                <button type="button" onClick={() => removeEducation(i)} className={removeLink}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Skills" hint="Type a skill and press Enter.">
          <div className="flex gap-2">
            <input
              className={input}
              placeholder="e.g. React"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />
            <button type="button" onClick={addSkill} className={`${btnPrimary} shrink-0`}>
              Add
            </button>
          </div>
          {form.skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {form.skills.map((skill, i) => (
                <span key={i} className={chip}>
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(i)}
                    aria-label={`Remove ${skill}`}
                    className="text-accent/70 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Projects"
          action={
            <button type="button" onClick={addProject} className={addLink}>
              + Add project
            </button>
          }
        >
          {form.projects.length === 0 && (
            <p className="text-sm text-muted">No projects added yet.</p>
          )}
          <div className="space-y-4">
            {form.projects.map((proj, i) => (
              <div key={i} className={subCard}>
                <Field label="Project name">
                  <input
                    className={input}
                    value={proj.name}
                    onChange={(e) => updateProject(i, "name", e.target.value)}
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    className={`${input} h-20`}
                    value={proj.description}
                    onChange={(e) => updateProject(i, "description", e.target.value)}
                  />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Tech stack (comma separated)">
                    <input
                      className={input}
                      value={proj.techStack.join(", ")}
                      onChange={(e) => updateProject(i, "techStack", e.target.value)}
                    />
                  </Field>
                  <Field label="Link">
                    <input
                      className={input}
                      value={proj.link}
                      onChange={(e) => updateProject(i, "link", e.target.value)}
                    />
                  </Field>
                </div>
                <button type="button" onClick={() => removeProject(i)} className={removeLink}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Certifications" hint="Optional. Type one and press Enter.">
          <div className="flex gap-2">
            <input
              className={input}
              placeholder="e.g. AWS Cloud Practitioner"
              value={certInput}
              onChange={(e) => setCertInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCert();
                }
              }}
            />
            <button type="button" onClick={addCert} className={`${btnPrimary} shrink-0`}>
              Add
            </button>
          </div>
          {form.certifications.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {form.certifications.map((cert, i) => (
                <span key={i} className={chip}>
                  {cert}
                  <button
                    type="button"
                    onClick={() => removeCert(i)}
                    aria-label={`Remove ${cert}`}
                    className="text-accent/70 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Target job description"
          hint="Paste the full job post. Your resume is written to match it."
        >
          <textarea
            className={`${input} h-44`}
            placeholder="Paste the job description here"
            value={form.jobDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, jobDescription: e.target.value }))}
            required
          />
        </Section>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/90 p-4 shadow-lg shadow-indigo-100 backdrop-blur">
          <p className="text-sm text-muted">Ready? Your resume is written in about 15 seconds.</p>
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