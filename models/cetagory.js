import mongoose from "mongoose";

const CetagorySchema = new mongoose.Schema(
  {
    cetagoryName: {
      type: String,
      required: true,
      trim: true,
    },
    slugName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

const CetagoryModel =
  mongoose.models.Cetagory || mongoose.model("Cetagory", CetagorySchema);

export default CetagoryModel;
