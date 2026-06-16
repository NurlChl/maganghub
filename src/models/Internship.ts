import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInternship extends Document {
  companyId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  requirements: string;
  benefits?: string;
  quota: number;
  duration: number; // in months
  location: string;
  province?: string;
  city?: string;
  district?: string;
  addressDetail?: string;
  workType: "Onsite" | "Remote" | "Hybrid";
  deadline: Date;
  status: "Draft" | "Active" | "Closed" | "Archived";
  isApproved: boolean;
  approvedBy: mongoose.Types.ObjectId | null;
  approvedAt: Date | null;
  period: string;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const InternshipSchema = new Schema<IInternship>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "InternshipCategory",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Judul lowongan magang wajib diisi"],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Deskripsi magang wajib diisi"],
      trim: true,
    },
    requirements: {
      type: String,
      required: [true, "Persyaratan magang wajib diisi"],
      trim: true,
    },
    benefits: {
      type: String,
      trim: true,
      default: "",
    },
    quota: {
      type: Number,
      required: [true, "Kuota magang wajib diisi"],
      min: [1, "Kuota minimal 1 orang"],
    },
    duration: {
      type: Number,
      required: [true, "Durasi magang wajib diisi"],
      min: [1, "Durasi minimal 1 bulan"],
    },
    location: {
      type: String,
      required: [true, "Lokasi magang wajib diisi"],
      trim: true,
    },
    province: {
      type: String,
      default: "",
    },
    city: {
      type: String,
      default: "",
    },
    district: {
      type: String,
      default: "",
    },
    addressDetail: {
      type: String,
      default: "",
    },
    workType: {
      type: String,
      enum: ["Onsite", "Remote", "Hybrid"],
      default: "Onsite",
    },
    deadline: {
      type: Date,
      required: [true, "Batas waktu pendaftaran (deadline) wajib diisi"],
    },
    status: {
      type: String,
      enum: ["Draft", "Active", "Closed", "Archived"],
      default: "Draft",
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    period: {
      type: String,
      default: "",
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

const Internship: Model<IInternship> =
  mongoose.models.Internship || mongoose.model<IInternship>("Internship", InternshipSchema);

export default Internship;
