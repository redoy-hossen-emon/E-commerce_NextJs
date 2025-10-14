import mongoose from "mongoose";

const { Schema } = mongoose;

const ProductSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    originalPrice: {
      type: Number,
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: true,
    },
    discountPercentage: {
      type: Number,
      default: 0,
    },
    // 👇 media: array of objects (can be images, videos, etc.)
    media: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    description: {
      type: String,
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

// Add index for category (helps category queries)
ProductSchema.index({ category: 1 });

// Optional: if you want to prevent duplicate slugs
ProductSchema.index({ slug: 1 }, { unique: true });

// Reuse existing model if already compiled
const ProductModel =
  mongoose.models.Products || mongoose.model("Products", ProductSchema);

export default ProductModel;
