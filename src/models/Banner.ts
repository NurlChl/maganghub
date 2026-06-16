import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBanner extends Document {
  title: string;
  image: string; // URL to the banner image
  url?: string;  // Destination link when clicked
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBanner>(
  {
    title: {
      type: String,
      required: [true, "Judul banner wajib diisi"],
      trim: true,
    },
    image: {
      type: String,
      required: [true, "URL gambar banner wajib diisi"],
    },
    url: {
      type: String,
      trim: true,
      default: "",
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Banner: Model<IBanner> = mongoose.models.Banner || mongoose.model<IBanner>("Banner", BannerSchema);

export default Banner;
