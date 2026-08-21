import mongoose from "mongoose";

const BlogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: String,
    content: String,
    image: String,
    category: String,
    author: String,
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Blog", BlogSchema);
