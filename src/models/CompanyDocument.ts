import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICompanyDocument extends Document {
  companyId: mongoose.Types.ObjectId;
  documentType: "NPWP" | "Legalitas" | "Lainnya";
  fileUrl: string;
  verificationStatus: "Pending" | "Approved" | "Rejected";
  createdAt: Date;
  updatedAt: Date;
}

const CompanyDocumentSchema = new Schema<ICompanyDocument>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    documentType: {
      type: String,
      enum: ["NPWP", "Legalitas", "Lainnya"],
      required: [true, "Jenis dokumen wajib diisi"],
    },
    fileUrl: {
      type: String,
      required: [true, "URL berkas dokumen wajib diisi"],
    },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

const CompanyDocument: Model<ICompanyDocument> =
  mongoose.models.CompanyDocument || mongoose.model<ICompanyDocument>("CompanyDocument", CompanyDocumentSchema);

export default CompanyDocument;
