import { useState } from "react";
import type { ReactNode } from "react";
import type { ProfileData } from "../types/resume";
import Reveal from "./Reveal";
import { btnPrimary, input } from "../utils/ui";

const addLink = "text-sm font-semibold text-accent hover:underline";
const removeLink = "text-sm font-medium text-muted transition-colors hover:text-red-600";
const subCard = "space-y-3 rounded-xl border border-line bg-surface p-4";
const chip =
  "flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent";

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

type PersonalField = keyof ProfileData["personalInfo"];
type ExpField = "company" | "role" | "startDate" | "endDate";
type EduField = "institution" | "degree" | "startDate" | "endDate";

const personalFields: { key: PersonalField; label: string; required?: boolean; type?: string }[] = [
  { key: "name", label: "Full name", required: true },
  { key: "email", label: "Email", required: true, type: "email" },
  { key: "phone", label: "Phone" },
  { key: "location", label: "Location" },
  { key: "linkedin", label: "LinkedIn URL" },
  { key: "github", label: "GitHub URL" },
];

const expFields: { key: ExpField; label: string; placeholder?: string }[] = [
  { key: "company", label: "Company" },
  { key: "role", label: "Role" },
  { key: "startDate", label: "Start date", placeholder: "Jan 2025" },
  { key: "endDate", label: "End date", placeholder: "Jun 2025 or Present" },
];

const eduFields: { key: EduField; label: string }[] = [
  { key: "institution", label: "Institution" },
  { key: "degree", label: "Degree" },
  { key: "startDate", label: "Start year" },
  { key: "endDate", label: "End year" },
];

interface ProfileFormProps {
  value: ProfileData;
  onChange: (next: ProfileData) => void;
}

const ProfileForm = ({ value, onChange }: ProfileFormProps) => {
  const [skillInput, setSkillInput] = useState("");
  const [certInput, setCertInput] = useState("");

  const update = (patch: Partial<ProfileData>) => onChange({ ...value, ...patch });

  // --- Personal info ---
  const updatePersonalInfo = (field: PersonalField, v: string) =>
    update({ personalInfo: { ...value.personalInfo, [field]: v } });

  // --- Experience ---
  const addExperience = () =>
    update({
      experience: [
        ...value.experience,
        { company: "", role: "", startDate: "", endDate: "", bullets: [""] },
      ],
    });

  const updateExperience = (index: number, field: ExpField, v: string) =>
    update({
      experience: value.experience.map((exp, i) => (i === index ? { ...exp, [field]: v } : exp)),
    });

  const updateBullet = (expIndex: number, bulletIndex: number, v: string) =>
    update({
      experience: value.experience.map((exp, i) =>
        i === expIndex
          ? { ...exp, bullets: exp.bullets.map((b, bi) => (bi === bulletIndex ? v : b)) }
          : exp
      ),
    });

  const addBullet = (expIndex: number) =>
    update({
      experience: value.experience.map((exp, i) =>
        i === expIndex ? { ...exp, bullets: [...exp.bullets, ""] } : exp
      ),
    });

  const removeExperience = (index: number) =>
    update({ experience: value.experience.filter((_, i) => i !== index) });

  // --- Education ---
  const addEducation = () =>
    update({
      education: [...value.education, { institution: "", degree: "", startDate: "", endDate: "" }],
    });

  const updateEducation = (index: number, field: EduField, v: string) =>
    update({
      education: value.education.map((edu, i) => (i === index ? { ...edu, [field]: v } : edu)),
    });

  const removeEducation = (index: number) =>
    update({ education: value.education.filter((_, i) => i !== index) });

  // --- Skills ---
  const addSkill = () => {
    const skill = skillInput.trim();
    if (!skill) return;
    if (!value.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      update({ skills: [...value.skills, skill] });
    }
    setSkillInput("");
  };

  const removeSkill = (index: number) =>
    update({ skills: value.skills.filter((_, i) => i !== index) });

  // --- Projects ---
  const addProject = () =>
    update({
      projects: [...value.projects, { name: "", description: "", techStack: [], link: "" }],
    });

  const updateProject = (index: number, field: "name" | "description" | "link", v: string) =>
    update({
      projects: value.projects.map((p, i) => (i === index ? { ...p, [field]: v } : p)),
    });

  const updateProjectTech = (index: number, v: string) =>
    update({
      projects: value.projects.map((p, i) =>
        i === index ? { ...p, techStack: v.split(",").map((t) => t.trim()) } : p
      ),
    });

  const removeProject = (index: number) =>
    update({ projects: value.projects.filter((_, i) => i !== index) });

  // --- Certifications ---
  const addCert = () => {
    const cert = certInput.trim();
    if (!cert) return;
    update({ certifications: [...value.certifications, cert] });
    setCertInput("");
  };

  const removeCert = (index: number) =>
    update({ certifications: value.certifications.filter((_, i) => i !== index) });

  return (
    <div className="space-y-6">
      <Section title="Personal info">
        <div className="grid gap-4 sm:grid-cols-2">
          {personalFields.map((f) => (
            <Field key={f.key} label={f.label}>
              <input
                type={f.type ?? "text"}
                className={input}
                value={value.personalInfo[f.key] ?? ""}
                onChange={(e) => updatePersonalInfo(f.key, e.target.value)}
                required={f.required}
              />
            </Field>
          ))}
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
        {value.experience.length === 0 && (
          <p className="text-sm text-muted">No experience added yet.</p>
        )}
        <div className="space-y-4">
          {value.experience.map((exp, i) => (
            <div key={i} className={subCard}>
              <div className="grid gap-3 sm:grid-cols-2">
                {expFields.map((f) => (
                  <Field key={f.key} label={f.label}>
                    <input
                      className={input}
                      placeholder={f.placeholder}
                      value={exp[f.key]}
                      onChange={(e) => updateExperience(i, f.key, e.target.value)}
                    />
                  </Field>
                ))}
              </div>
              <div className="space-y-2">
                <span className="text-sm font-medium">What you did</span>
                {exp.bullets.map((bullet, bi) => (
                  <input
                    key={bi}
                    className={input}
                    placeholder="e.g. Built REST APIs with Node.js and Express"
                    value={bullet}
                    onChange={(e) => updateBullet(i, bi, e.target.value)}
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
        {value.education.length === 0 && (
          <p className="text-sm text-muted">No education added yet.</p>
        )}
        <div className="space-y-4">
          {value.education.map((edu, i) => (
            <div key={i} className={subCard}>
              <div className="grid gap-3 sm:grid-cols-2">
                {eduFields.map((f) => (
                  <Field key={f.key} label={f.label}>
                    <input
                      className={input}
                      value={edu[f.key]}
                      onChange={(e) => updateEducation(i, f.key, e.target.value)}
                    />
                  </Field>
                ))}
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
        {value.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {value.skills.map((skill, i) => (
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
        {value.projects.length === 0 && (
          <p className="text-sm text-muted">No projects added yet.</p>
        )}
        <div className="space-y-4">
          {value.projects.map((proj, i) => (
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
                    onChange={(e) => updateProjectTech(i, e.target.value)}
                  />
                </Field>
                <Field label="Link">
                  <input
                    className={input}
                    value={proj.link ?? ""}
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
        {value.certifications.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {value.certifications.map((cert, i) => (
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
    </div>
  );
};

export default ProfileForm;