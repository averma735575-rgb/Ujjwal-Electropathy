import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  Upload,
} from "lucide-react";
import { api, resolveImageUrl } from "../../api";
import { useToast } from "../Toast";
import { AField, Modal, ConfirmDialog, StatusBadge, EmptyState } from "../ui";

const BLANK = {
  image: "",
  order: 0,
};

export default function HeroSlides() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const toast = useToast();

  function load() {
    setLoading(true);

    api
      .get("/hero-slides/admin")
      .then((res) => setItems(res.data.data.items || []))
      .catch(() => toast.error("Unable to load hero slides."))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSave(form) {
    setSaving(true);

    try {
      // Only Background Image and Display Order are saved
      const payload = {
        image: form.image || "",
        order: Number(form.order) || 0,
      };

      if (form._id) {
        await api.put(`/hero-slides/${form._id}`, payload);
        toast.success("Hero slide updated successfully.");
      } else {
        await api.post("/hero-slides", payload);
        toast.success("Hero slide added successfully.");
      }

      setEditing(null);
      load();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to save changes."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeletingBusy(true);

    try {
      await api.delete(`/hero-slides/${deleting._id}`);

      toast.success("Hero slide deleted successfully.");

      setDeleting(null);
      load();
    } catch {
      toast.error("Unable to delete hero slide.");
    } finally {
      setDeletingBusy(false);
    }
  }

  async function toggleActive(item) {
    try {
      await api.patch(`/hero-slides/${item._id}/toggle`);
      load();
    } catch {
      toast.error("Unable to update status.");
    }
  }

  async function move(item, direction) {
    const idx = items.findIndex((i) => i._id === item._id);
    const swapWith = items[idx + direction];

    if (!swapWith) return;

    try {
      await api.patch("/hero-slides/reorder", {
        order: [
          {
            id: item._id,
            order: swapWith.order ?? idx + direction,
          },
          {
            id: swapWith._id,
            order: item.order ?? idx,
          },
        ],
      });

      load();
    } catch {
      toast.error("Unable to reorder.");
    }
  }

  return (
    <div className="a-page">
      <div className="a-page-head">
        <h1>Hero Slides</h1>

        <button
          type="button"
          className="btn primary"
          onClick={() => setEditing({ ...BLANK })}
        >
          <Plus size={16} />
          Add Slide
        </button>
      </div>

      <p className="a-hint">
        Only <strong>Active</strong> slides appear in the public homepage
        carousel, in the order shown below.
      </p>

      <div className="a-slide-grid">
        {loading ? (
          <p>Loading...</p>
        ) : items.length === 0 ? (
          <EmptyState text="No hero slides yet. Add one to get started." />
        ) : (
          items.map((item, idx) => (
            <div key={item._id} className="a-slide-card">
              <div
                className="a-slide-thumb"
                style={
                  item.image
                    ? {
                        backgroundImage: `url(${resolveImageUrl(
                          item.image
                        )})`,
                      }
                    : {}
                }
              >
                {!item.image && <span>No image</span>}
              </div>

              <div className="a-slide-body">
                <strong>
                  {item.title} {item.highlight}
                </strong>

                <p>{item.description}</p>

                <button
                  type="button"
                  className="a-badge-btn"
                  onClick={() => toggleActive(item)}
                >
                  <StatusBadge active={item.active} />
                </button>
              </div>

              <div className="a-row-actions">
                <button
                  type="button"
                  className="a-icon-btn"
                  disabled={idx === 0}
                  onClick={() => move(item, -1)}
                  aria-label="Move up"
                >
                  <ArrowUp size={15} />
                </button>

                <button
                  type="button"
                  className="a-icon-btn"
                  disabled={idx === items.length - 1}
                  onClick={() => move(item, 1)}
                  aria-label="Move down"
                >
                  <ArrowDown size={15} />
                </button>

                <button
                  type="button"
                  className="a-icon-btn"
                  onClick={() => setPreviewing(item)}
                  aria-label="Preview"
                >
                  <Eye size={15} />
                </button>

                <button
                  type="button"
                  className="a-icon-btn"
                  onClick={() => setEditing(item)}
                  aria-label="Edit"
                >
                  <Pencil size={15} />
                </button>

                <button
                  type="button"
                  className="a-icon-btn danger"
                  onClick={() => setDeleting(item)}
                  aria-label="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {editing && (
        <SlideForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
          saving={saving}
        />
      )}

      {previewing && (
        <Modal
          title="Slide Preview"
          onClose={() => setPreviewing(null)}
          wide
        >
          <div
            className="hero-slide-preview"
            style={
              previewing.image
                ? {
                    backgroundImage: `url(${resolveImageUrl(
                      previewing.image
                    )})`,
                  }
                : {}
            }
          >
            <div className="hero-slide-preview-content">
              {previewing.badge && (
                <span className="badge">{previewing.badge}</span>
              )}

              <h2>
                {previewing.title} <em>{previewing.highlight}</em>
              </h2>

              <p>{previewing.description}</p>

              <div className="hero-actions">
                <span className="btn primary">
                  {previewing.primaryButtonText}
                </span>

                <span className="btn outline">
                  {previewing.secondaryButtonText}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          message="Are you sure you want to delete this hero slide?"
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
          busy={deletingBusy}
        />
      )}
    </div>
  );
}

function SlideForm({ initial, onCancel, onSave, saving }) {
  const toast = useToast();
  const [form, setForm] = useState({
    image: initial?.image || "",
    order: initial?.order ?? 0,
    _id: initial?._id,
  });

  const [uploading, setUploading] = useState(false);

  const set = (name, value) => {
    setForm((f) => ({
      ...f,
      [name]: value,
    }));
  };

  async function handleImageUpload(file) {
    if (!file) return;

    setUploading(true);

    try {
      const body = new FormData();

      body.append("image", file);
      // Lets the backend clean up the previous GridFS-stored image being replaced.
      if (form.image) body.append("replaces", form.image);

      const res = await api.post("/upload", body, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      set("image", res.data.data.url);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Image upload failed. Please try a JPG, PNG or WEBP under 5MB.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal
      title={form._id ? "Edit Hero Slide" : "Add Hero Slide"}
      onClose={onCancel}
      wide
    >
      <form
        className="a-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
      >
        {/* =========================
            BACKGROUND IMAGE
        ========================== */}
        <div className="a-field">
          <span>Background Image</span>

          <div className="a-image-input">
            <input
              type="text"
              placeholder="Image URL"
              value={form.image || ""}
              onChange={(e) => set("image", e.target.value)}
              required
            />

            <label className="btn outline small">
              <Upload size={14} />

              {uploading ? "Uploading..." : "Upload"}

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(e) =>
                  handleImageUpload(e.target.files[0])
                }
              />
            </label>
          </div>

          {form.image && (
            <img
              src={resolveImageUrl(form.image)}
              alt=""
              className="a-image-preview"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          )}
        </div>

        {/* =========================
            DISPLAY ORDER
        ========================== */}
        <AField
          label="Display Order"
          type="number"
          value={form.order}
          onChange={(v) => set("order", v)}
        />

        {/* =========================
            ACTION BUTTONS
        ========================== */}
        <div className="a-modal-actions">
          <button
            type="button"
            className="btn outline"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}