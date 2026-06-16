import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICompany extends Document {
  userId: mongoose.Types.ObjectId;
  companyName: string;
  slug: string;
  website?: string;
  logo?: string;
  description: string;
  address: string;
  province?: string;
  city?: string;
  district?: string;
  verificationStatus: "Pending" | "Approved" | "Rejected";
  verifiedBy: mongoose.Types.ObjectId | null;
  verifiedAt: Date | null;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const CompanySchema = new Schema<ICompany>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, "Nama perusahaan wajib diisi"],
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
    website: {
      type: String,
      trim: true,
      default: "",
    },
    logo: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      required: [true, "Deskripsi perusahaan wajib diisi"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Alamat perusahaan wajib diisi"],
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
    verificationStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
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

const Company: Model<ICompany> = mongoose.models.Company || mongoose.model<ICompany>("Company", CompanySchema);

export default Company;
