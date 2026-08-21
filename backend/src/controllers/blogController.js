import { Blog } from "../models/index.js";
import { ok, fail } from "../utils/response.js";
import { crudFactory } from "./crudFactory.js";

const base = crudFactory(Blog, {
  publicFilter: { published: true },
  sort: { createdAt: -1 },
  searchFields: ["title", "excerpt", "category"]
});

export default {
  ...base,
  getBySlug: async (req, res) => {
    const blog = await Blog.findOne({ slug: req.params.slug, published: true });
    if (!blog) return fail(res, "Blog post not found", 404);
    return ok(res, blog);
  }
};
