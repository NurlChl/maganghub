import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISystemSetting extends Document {
  activePeriod: string;
  companyRegStart: Date;
  companyRegEnd: Date;
  companyVerificationStart: Date;
  companyVerificationEnd: Date;
  lokerPublishStart: Date;
  lokerPublishEnd: Date;
  applyStart: Date;
  applyEnd: Date;
  autoVerifyLoker: boolean;
  maxLokerPerCompany: number;
  defaultInternshipDuration: number;
  createdAt: Date;
  updatedAt: Date;
}

const SystemSettingSchema = new Schema<ISystemSetting>(
  {
    activePeriod: {
      type: String,
      required: true,
      default: "Periode Ganjil 2026",
    },
    companyRegStart: {
      type: Date,
      required: true,
      default: () => new Date("2026-06-01"),
    },
    companyRegEnd: {
      type: Date,
      required: true,
      default: () => new Date("2026-06-30"),
    },
    companyVerificationStart: {
      type: Date,
      required: true,
      default: () => new Date("2026-06-01"),
    },
    companyVerificationEnd: {
      type: Date,
      required: true,
      default: () => new Date("2026-07-15"),
    },
    lokerPublishStart: {
      type: Date,
      required: true,
      default: () => new Date("2026-06-15"),
    },
    lokerPublishEnd: {
      type: Date,
      required: true,
      default: () => new Date("2026-07-31"),
    },
    applyStart: {
      type: Date,
      required: true,
      default: () => new Date("2026-07-01"),
    },
    applyEnd: {
      type: Date,
      required: true,
      default: () => new Date("2026-08-31"),
    },
    autoVerifyLoker: {
      type: Boolean,
      required: true,
      default: false,
    },
    maxLokerPerCompany: {
      type: Number,
      required: true,
      default: 5,
    },
    defaultInternshipDuration: {
      type: Number,
      required: true,
      default: 6,
    },
  },
  {
    timestamps: true,
  }
);

const SystemSetting: Model<ISystemSetting> =
  mongoose.models.SystemSetting || mongoose.model<ISystemSetting>("SystemSetting", SystemSettingSchema);

export default SystemSetting;
