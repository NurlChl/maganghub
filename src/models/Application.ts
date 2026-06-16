import mongoose, { Schema, Document, Model } from "mongoose";

export interface IApplication extends Document {
  internshipId: mongoose.Types.ObjectId;
  participantId: mongoose.Types.ObjectId;
  companyId: mongoose.Types.ObjectId;
  status: "Submitted" | "Reviewed" | "Shortlisted" | "Interview" | "Accepted" | "Rejected";
  notes?: string;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    internshipId: {
      type: Schema.Types.ObjectId,
      ref: "Internship",
      required: true,
      index: true,
    },
    participantId: {
      type: Schema.Types.ObjectId,
      ref: "ParticipantProfile",
      required: true,
      index: true,
    },
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["Submitted", "Reviewed", "Shortlisted", "Interview", "Accepted", "Rejected"],
      default: "Submitted",
    },
    notes: {
      type: String,
      trim: true,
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

// Compound index to prevent double application by same user to the same internship
ApplicationSchema.index({ internshipId: 1, participantId: 1 }, { unique: true });

const Application: Model<IApplication> =
  mongoose.models.Application || mongoose.model<IApplication>("Application", ApplicationSchema);

export default Application;
