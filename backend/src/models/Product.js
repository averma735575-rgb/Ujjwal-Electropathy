import mongoose from "mongoose";
import Category from "./Category.js";

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    category: { type: mongoose.Schema.Types.Mixed, default: "" }, // string (legacy) OR ObjectId ref Category
    categoryRef: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    price: { type: Number, default: 0 },
    salePrice: { type: Number, default: 0 },
    sku: { type: String, default: "" },
    stock: { type: Number, default: 0 },
    image: { type: String, default: "" },
    images: { type: [String], default: [] },
    description: { type: String, default: "" },
    benefits: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    availability: { type: Boolean, default: true }, // legacy field, kept working
    status: { type: Boolean, default: true }, // legacy field, kept working
    active: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

// Keep the legacy `category` name string in sync with `categoryRef` so
// existing code/pages that display or filter by `category` (a plain string)
// keep working even though the admin form now saves a real category id.
async function syncCategoryName(categoryRef, update) {
  if (!categoryRef) return;
  const cat = await Category.findById(categoryRef).select("name").lean();
  if (cat) update.category = cat.name;
}

ProductSchema.pre("save", async function syncOnSave(next) {
  if (this.isModified("categoryRef") && this.categoryRef) {
    const update = {};
    await syncCategoryName(this.categoryRef, update);
    if (update.category) this.category = update.category;
  }
  next();
});

ProductSchema.pre("findOneAndUpdate", async function syncOnUpdate(next) {
  const update = this.getUpdate() || {};
  if (update.categoryRef) {
    await syncCategoryName(update.categoryRef, update);
    this.setUpdate(update);
  }
  next();
});

export default mongoose.model("Product", ProductSchema);
