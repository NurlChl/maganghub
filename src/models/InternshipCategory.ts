import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInternshipCategory extends Document {
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

const InternshipCategorySchema = new Schema<IInternshipCategory>(
  {
    name: {
      type: String,
      required: [true, "Nama kategori wajib diisi"],
      unique: true,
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
  },
  {
    timestamps: true,
  }
);

const InternshipCategory: Model<IInternshipCategory> =
  mongoose.models.InternshipCategory ||
  mongoose.model<IInternshipCategory>("InternshipCategory", InternshipCategorySchema);

export default InternshipCategory;
