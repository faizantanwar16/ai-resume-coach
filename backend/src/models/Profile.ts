import mongoose, { Document, Schema, Types } from "mongoose";

interface IExperience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

interface IEducation {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
}

interface IProject {
  name: string;
  description: string;
  techStack: string[];
  link?: string;
}

export interface IProfile extends Document {
  user: Types.ObjectId;
  personalInfo: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    github?: string;
  };
  experience: IExperience[];
  education: IEducation[];
  skills: string[];
  projects: IProject[];
  certifications: string[];
  createdAt: Date;
  updatedAt: Date;
}

const profileSchema = new Schema<IProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    personalInfo: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: String,
      location: String,
      linkedin: String,
      github: String,
    },
    experience: [
      {
        company: { type: String, required: true },
        role: { type: String, required: true },
        startDate: { type: String, required: true },
        endDate: { type: String, required: true },
        bullets: [{ type: String }],
      },
    ],
    education: [
      {
        institution: { type: String, required: true },
        degree: { type: String, required: true },
        startDate: { type: String, required: true },
        endDate: { type: String, required: true },
      },
    ],
    skills: [{ type: String }],
    projects: [
      {
        name: { type: String, required: true },
        description: { type: String, required: true },
        techStack: [{ type: String }],
        link: String,
      },
    ],
    certifications: [{ type: String }],
  },
  { timestamps: true }
);

const Profile = mongoose.model<IProfile>("Profile", profileSchema);
export default Profile;