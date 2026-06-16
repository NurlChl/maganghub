import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExperience {
  title: string;
  company: string;
  startDate: Date;
  endDate: Date | null;
  description?: string;
}

export interface IParticipantProfile extends Document {
  userId: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  university: string;
  major: string;
  semester: number;
  gpa: number;
  skills: string[];
  experiences: IExperience[];
  portfolioLinks: string[];
  cvUrl?: string;
  ktpUrl?: string;
  ktmUrl?: string;
  sertifikatUrl?: string;
  completionPercentage: number;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ExperienceSchema = new Schema<IExperience>({
  title: { type: String, required: true },
  company: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, default: null },
  description: { type: String, default: "" },
});

const ParticipantProfileSchema = new Schema<IParticipantProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: [true, "Nama lengkap wajib diisi"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Nomor telepon wajib diisi"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Alamat wajib diisi"],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "Kota wajib diisi"],
      trim: true,
    },
    province: {
      type: String,
      required: [true, "Provinsi wajib diisi"],
      trim: true,
    },
    university: {
      type: String,
      required: [true, "Universitas/Sekolah wajib diisi"],
      trim: true,
    },
    major: {
      type: String,
      required: [true, "Jurusan wajib diisi"],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, "Semester wajib diisi"],
      min: 1,
    },
    gpa: {
      type: Number,
      required: [true, "IPK wajib diisi"],
      min: 0,
      max: 4.0,
    },
    skills: {
      type: [String],
      default: [],
    },
    experiences: {
      type: [ExperienceSchema],
      default: [],
    },
    portfolioLinks: {
      type: [String],
      default: [],
    },
    cvUrl: {
      type: String,
      default: "",
    },
    ktpUrl: {
      type: String,
      default: "",
    },
    ktmUrl: {
      type: String,
      default: "",
    },
    sertifikatUrl: {
      type: String,
      default: "",
    },
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const ParticipantProfile: Model<IParticipantProfile> =
  mongoose.models.ParticipantProfile ||
  mongoose.model<IParticipantProfile>("ParticipantProfile", ParticipantProfileSchema);

export default ParticipantProfile;
