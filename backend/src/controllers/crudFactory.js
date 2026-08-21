import { ok, fail } from "../utils/response.js";

/**
 * Builds a standard set of CRUD handlers for a Mongoose model.
 *
 * options:
 *  - publicFilter: query object applied when listing for the PUBLIC (unauthenticated) route,
 *                   e.g. { active: true }. Admin routes always see everything.
 *  - sort: default sort object, e.g. { order: 1, createdAt: -1 }
 *  - searchFields: string[] of fields eligible for the `?search=` query param
 *  - populate: field(s) to populate on read
 */
export function crudFactory(Model, options = {}) {
  const { publicFilter = {}, sort = { createdAt: -1 }, searchFields = [], populate = null } = options;

  function buildQuery(reqQuery, baseFilter) {
    const filter = { ...baseFilter };
    if (reqQuery.search && searchFields.length) {
      const regex = new RegExp(reqQuery.search.trim(), "i");
      filter.$or = searchFields.map((f) => ({ [f]: regex }));
    }
    if (reqQuery.active === "true") filter.active = true;
    if (reqQuery.active === "false") filter.active = false;
    if (reqQuery.category) filter.category = reqQuery.category;
    if (reqQuery.status) filter.status = reqQuery.status;
    return filter;
  }

  return {
    // Public listing - only active/published records, paginated + searchable.
    listPublic: async (req, res) => {
      const filter = buildQuery(req.query, publicFilter);
      let query = Model.find(filter).sort(sort);
      if (populate) query = query.populate(populate);
      const data = await query;
      return ok(res, data);
    },

    // Admin listing - everything, with pagination + search + filters.
    listAdmin: async (req, res) => {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.min(parseInt(req.query.limit) || 50, 200);
      const filter = buildQuery(req.query, {});
      let query = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
      if (populate) query = query.populate(populate);
      const [data, total] = await Promise.all([query, Model.countDocuments(filter)]);
      return ok(res, { items: data, total, page, pages: Math.ceil(total / limit) || 1 });
    },

    getOne: async (req, res) => {
      let query = Model.findById(req.params.id);
      if (populate) query = query.populate(populate);
      const item = await query;
      if (!item) return fail(res, "Record not found", 404);
      return ok(res, item);
    },

    create: async (req, res) => {
      const item = await Model.create(req.body);
      return ok(res, item, "Created successfully", 201);
    },

    update: async (req, res) => {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });
      if (!item) return fail(res, "Record not found", 404);
      return ok(res, item, "Updated successfully");
    },

    remove: async (req, res) => {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return fail(res, "Record not found", 404);
      return ok(res, item, "Deleted successfully");
    },

    toggleActive: async (req, res) => {
      const item = await Model.findById(req.params.id);
      if (!item) return fail(res, "Record not found", 404);
      item.active = !item.active;
      await item.save();
      return ok(res, item, `Marked as ${item.active ? "active" : "inactive"}`);
    },

    reorder: async (req, res) => {
      const { order } = req.body; // [{ id, order }, ...]
      if (!Array.isArray(order)) return fail(res, "order must be an array", 400);
      await Promise.all(order.map((o) => Model.findByIdAndUpdate(o.id, { order: o.order })));
      return ok(res, null, "Order updated");
    }
  };
}
