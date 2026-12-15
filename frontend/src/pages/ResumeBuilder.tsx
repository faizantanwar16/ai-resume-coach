import { useState } from "react";
import type { ResumeFormData } from "../types/resume";
import { generateResume } from "../services/resumeService";
import axios from "axios";
import { useNavigate } from "react-router-dom";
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

const ResumeBuilder = () => {
  const [form, setForm] = useState<ResumeFormData>(emptyForm);
  const [skillInput, setSkillInput] = useState("");
  const [certInput, setCertInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<string | null>(null);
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
    setResult(null);
    setLoading(true);
    try {
      const resume = await generateResume(form);
      setResult(resume.generatedContent ?? null);
      navigate(`/resumes/${resume._id}`);
    } catch (err) {
  const message = axios.isAxiosError(err)
    ? err.response?.data?.message
    : "Something went wrong";
  setError(message || "Something went wrong");
}finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold">Build Your Resume</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Title */}
        <section className="space-y-2">
          <label className="block font-semibold">Resume Title</label>
          <input
            className="w-full border rounded px-3 py-2"
            placeholder="e.g. SWE Intern Resume - Google"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          />
        </section>

        {/* Personal Info */}
        <section className="space-y-2 border-t pt-4">
          <h2 className="text-xl font-semibold">Personal Info</h2>
          <input className="w-full border rounded px-3 py-2" placeholder="Full Name"
            value={form.personalInfo.name} onChange={(e) => updatePersonalInfo("name", e.target.value)} required />
          <input className="w-full border rounded px-3 py-2" placeholder="Email"
            value={form.personalInfo.email} onChange={(e) => updatePersonalInfo("email", e.target.value)} required />
          <input className="w-full border rounded px-3 py-2" placeholder="Phone"
            value={form.personalInfo.phone} onChange={(e) => updatePersonalInfo("phone", e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Location"
            value={form.personalInfo.location} onChange={(e) => updatePersonalInfo("location", e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="LinkedIn URL"
            value={form.personalInfo.linkedin} onChange={(e) => updatePersonalInfo("linkedin", e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="GitHub URL"
            value={form.personalInfo.github} onChange={(e) => updatePersonalInfo("github", e.target.value)} />
        </section>

        {/* Experience */}
        <section className="space-y-4 border-t pt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Experience</h2>
            <button type="button" onClick={addExperience} className="text-blue-600 text-sm font-medium">
              + Add Experience
            </button>
          </div>
          {form.experience.map((exp, i) => (
            <div key={i} className="border rounded p-4 space-y-2 bg-gray-50">
              <input className="w-full border rounded px-3 py-2" placeholder="Company"
                value={exp.company} onChange={(e) => updateExperience(i, "company", e.target.value)} />
              <input className="w-full border rounded px-3 py-2" placeholder="Role"
                value={exp.role} onChange={(e) => updateExperience(i, "role", e.target.value)} />
              <div className="flex gap-2">
                <input className="w-1/2 border rounded px-3 py-2" placeholder="Start Date"
                  value={exp.startDate} onChange={(e) => updateExperience(i, "startDate", e.target.value)} />
                <input className="w-1/2 border rounded px-3 py-2" placeholder="End Date"
                  value={exp.endDate} onChange={(e) => updateExperience(i, "endDate", e.target.value)} />
              </div>
              {exp.bullets.map((bullet, bi) => (
                <input key={bi} className="w-full border rounded px-3 py-2" placeholder="Bullet point"
                  value={bullet} onChange={(e) => updateExperienceBullet(i, bi, e.target.value)} />
              ))}
              <button type="button" onClick={() => addBullet(i)} className="text-sm text-blue-600">
                + Add bullet
              </button>
              <button type="button" onClick={() => removeExperience(i)} className="text-sm text-red-600 block">
                Remove this experience
              </button>
            </div>
          ))}
        </section>

        {/* Education */}
        <section className="space-y-4 border-t pt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Education</h2>
            <button type="button" onClick={addEducation} className="text-blue-600 text-sm font-medium">
              + Add Education
            </button>
          </div>
          {form.education.map((edu, i) => (
            <div key={i} className="border rounded p-4 space-y-2 bg-gray-50">
              <input className="w-full border rounded px-3 py-2" placeholder="Institution"
                value={edu.institution} onChange={(e) => updateEducation(i, "institution", e.target.value)} />
              <input className="w-full border rounded px-3 py-2" placeholder="Degree"
                value={edu.degree} onChange={(e) => updateEducation(i, "degree", e.target.value)} />
              <div className="flex gap-2">
                <input className="w-1/2 border rounded px-3 py-2" placeholder="Start Year"
                  value={edu.startDate} onChange={(e) => updateEducation(i, "startDate", e.target.value)} />
                <input className="w-1/2 border rounded px-3 py-2" placeholder="End Year"
                  value={edu.endDate} onChange={(e) => updateEducation(i, "endDate", e.target.value)} />
              </div>
              <button type="button" onClick={() => removeEducation(i)} className="text-sm text-red-600">
                Remove
              </button>
            </div>
          ))}
        </section>

        {/* Skills */}
        <section className="space-y-2 border-t pt-4">
          <h2 className="text-xl font-semibold">Skills</h2>
          <div className="flex gap-2">
            <input className="flex-1 border rounded px-3 py-2" placeholder="e.g. React"
              value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} />
            <button type="button" onClick={addSkill} className="bg-blue-600 text-white px-4 rounded">
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((skill, i) => (
              <span key={i} className="bg-gray-200 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                {skill}
                <button type="button" onClick={() => removeSkill(i)} className="text-red-600">×</button>
              </span>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section className="space-y-4 border-t pt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Projects</h2>
            <button type="button" onClick={addProject} className="text-blue-600 text-sm font-medium">
              + Add Project
            </button>
          </div>
          {form.projects.map((proj, i) => (
            <div key={i} className="border rounded p-4 space-y-2 bg-gray-50">
              <input className="w-full border rounded px-3 py-2" placeholder="Project Name"
                value={proj.name} onChange={(e) => updateProject(i, "name", e.target.value)} />
              <textarea className="w-full border rounded px-3 py-2" placeholder="Description"
                value={proj.description} onChange={(e) => updateProject(i, "description", e.target.value)} />
              <input className="w-full border rounded px-3 py-2" placeholder="Tech Stack (comma separated)"
                value={proj.techStack.join(", ")} onChange={(e) => updateProject(i, "techStack", e.target.value)} />
              <input className="w-full border rounded px-3 py-2" placeholder="Link"
                value={proj.link} onChange={(e) => updateProject(i, "link", e.target.value)} />
              <button type="button" onClick={() => removeProject(i)} className="text-sm text-red-600">
                Remove
              </button>
            </div>
          ))}
        </section>

        {/* Certifications */}
        <section className="space-y-2 border-t pt-4">
          <h2 className="text-xl font-semibold">Certifications</h2>
          <div className="flex gap-2">
            <input className="flex-1 border rounded px-3 py-2" placeholder="e.g. AWS Certified"
              value={certInput} onChange={(e) => setCertInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCert())} />
            <button type="button" onClick={addCert} className="bg-blue-600 text-white px-4 rounded">
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.certifications.map((cert, i) => (
              <span key={i} className="bg-gray-200 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                {cert}
                <button type="button" onClick={() => removeCert(i)} className="text-red-600">×</button>
              </span>
            ))}
          </div>
        </section>

        {/* Job Description */}
        <section className="space-y-2 border-t pt-4">
          <h2 className="text-xl font-semibold">Target Job Description</h2>
          <textarea
            className="w-full border rounded px-3 py-2 h-40"
            placeholder="Paste the job description here..."
            value={form.jobDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, jobDescription: e.target.value }))}
            required
          />
        </section>

        {error && <p className="text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Tailored Resume"}
        </button>
      </form>

      {result && (
        <div className="border-t pt-6">
          <h2 className="text-xl font-semibold mb-2">Generated Resume</h2>
          <pre className="whitespace-pre-wrap bg-gray-50 border rounded p-4 text-sm">{result}</pre>
        </div>
      )}
    </div>
  );
};

export default ResumeBuilder;