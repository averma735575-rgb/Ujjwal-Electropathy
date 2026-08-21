import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Search, Upload } from "lucide-react";
import { api, resolveImageUrl } from "../../api";
import { useToast } from "../Toast";
import { resourceConfigs } from "../resourceConfigs";
import { AField, ASelect, ACheckbox, Modal, ConfirmDialog, StatusBadge, EmptyState, TableLoading } from "../ui";

export default function ResourceCRUD({ resource }) {
  const config = resourceConfigs[resource];

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = edit
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [categories, setCategories] = useState([]);
  const toast = useToast();

  const listPath = config?.adminListPath || `${config?.apiBase}/admin`;
  const needsCategories = config?.fields?.some((f) => f.type === "categorySelect");

  function load() {
    if (!config) return;
    setLoading(true);
    api.get(listPath, { params: search ? { search } : {} })
      .then((res) => {
        const data = res.data.data;
        setItems(Array.isArray(data) ? data : data.items || []);
      })
      .catch(() => setError(`Unable to load ${config.title.toLowerCase()}. Please try again.`))
      .finally(() => setLoading(false));
  }

  useEffect(load, [resource]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!needsCategories) return;
    api.get("/categories/admin")
      .then((res) => setCategories(res.data.data.items || []))
      .catch(() => {});
  }, [needsCategories]);

  if (!config) return <div className="a-page"><div className="a-alert error">Unknown resource.</div></div>;

  function openNew() {
    const blank = {};
    config.fields.forEach((f) => { blank[f.name] = f.type === "checkbox" ? false : ""; });
    setEditing(blank);
  }

  async function handleSave(form) {
    setSaving(true);
    try {
      const payload = { ...form };
      config.fields.forEach((f) => {
        if (f.type === "list" && typeof payload[f.name] === "string") {
          payload[f.name] = payload[f.name].split(",").map((s) => s.trim()).filter(Boolean);
        }
        if (f.type === "number" && payload[f.name] !== "") {
          payload[f.name] = Number(payload[f.name]);
        }
        if (f.type === "categorySelect" && payload[f.name]) {
          const match = categories.find((c) => c._id === payload[f.name]);
          if (match) payload.category = match.name;
        }
      });
      if (form._id) {
        await api.put(`${config.apiBase}/${form._id}`, payload);
        toast.success(`${config.title.slice(0, -1) || "Item"} updated successfully.`);
      } else {
        await api.post(config.apiBase, payload);
        toast.success(`${config.title.slice(0, -1) || "Item"} added successfully.`);
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeletingBusy(true);
    setDeleteError("");
    try {
      await api.delete(`${config.apiBase}/${deleting._id}`);
      toast.success(`Deleted successfully.`);
      setDeleting(null);
      load();
    } catch (err) {
      const message = err?.response?.data?.message || "Unable to delete. Please try again.";
      setDeleteError(message);
      toast.error(message);
    } finally {
      setDeletingBusy(false);
    }
  }

  async function toggleActive(item) {
    try {
      await api.patch(`${config.apiBase}/${item._id}/toggle`);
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
      await api.patch(`${config.apiBase}/reorder`, {
        order: [
          { id: item._id, order: swapWith.order ?? idx + direction },
          { id: swapWith._id, order: item.order ?? idx }
        ]
      });
      load();
    } catch {
      toast.error("Unable to reorder.");
    }
  }

  return (
    <div className="a-page">
      <div className="a-page-head">
        <h1>{config.title}</h1>
        <button type="button" className="btn primary" onClick={openNew}>
          <Plus size={16} /> Add {config.emptyLabel}
        </button>
      </div>

      {config.disclaimer && <div className="a-alert info">{config.disclaimer}</div>}

      <div className="a-toolbar">
        <div className="a-search">
          <Search size={16} />
          <input
            placeholder={`Search ${config.title.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
        </div>
        <button type="button" className="btn outline" onClick={load}>Search</button>
      </div>

      {error && <div className="a-alert error">{error}</div>}

      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              {config.columns.map((c) => <th key={c.key}>{c.label}</th>)}
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableLoading colSpan={config.columns.length + 2} />
            ) : items.length === 0 ? (
              <tr><td colSpan={config.columns.length + 2}><EmptyState text={`No ${config.title.toLowerCase()} yet. Add one to get started.`} /></td></tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item._id}>
                  {config.columns.map((c) => (
                    <td key={c.key} data-label={c.label}>
                      {c.image ? (
                        item[c.key] ? <img src={resolveImageUrl(item[c.key])} alt="" className="a-table-thumb" onError={(e) => { e.target.style.visibility = "hidden"; }} /> : "—"
                      ) : c.bool ? (
                        item[c.key] ? "Yes" : "No"
                      ) : (
                        Array.isArray(item[c.key]) ? item[c.key].join(", ") : String(item[c.key] ?? "—")
                      )}
                    </td>
                  ))}
                  <td data-label="Status">
                    <button type="button" className="a-badge-btn" onClick={() => toggleActive(item)}>
                      <StatusBadge active={item.active !== false} />
                    </button>
                  </td>
                  <td data-label="Actions">
                    <div className="a-row-actions">
                      {config.reorder && (
                        <>
                          <button type="button" className="a-icon-btn" disabled={idx === 0} onClick={() => move(item, -1)} aria-label="Move up"><ArrowUp size={15} /></button>
                          <button type="button" className="a-icon-btn" disabled={idx === items.length - 1} onClick={() => move(item, 1)} aria-label="Move down"><ArrowDown size={15} /></button>
                        </>
                      )}
                      <button type="button" className="a-icon-btn" onClick={() => setEditing(item)} aria-label="Edit"><Pencil size={15} /></button>
                      <button type="button" className="a-icon-btn danger" onClick={() => setDeleting(item)} aria-label="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <ResourceForm
          config={config}
          initial={editing}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
          saving={saving}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={deleteError || `Are you sure you want to delete this ${config.emptyLabel}?`}
          confirmLabel={deleteError ? "OK" : "Delete"}
          onCancel={() => { setDeleting(null); setDeleteError(""); }}
          onConfirm={deleteError ? () => { setDeleting(null); setDeleteError(""); } : handleDelete}
          busy={deletingBusy}
        />
      )}
    </div>
  );
}

function ResourceForm({ config, initial, categories = [], onCancel, onSave, saving }) {
  const toast = useToast();
  const [form, setForm] = useState(() => {
    const f = { ...initial };
    config.fields.forEach((field) => {
      if (field.type === "list" && Array.isArray(f[field.name])) f[field.name] = f[field.name].join(", ");
    });
    return f;
  });
  const [uploading, setUploading] = useState(null);

  // Older records may only have the legacy `category` name string and no
  // categoryRef id yet — once categories load, match it up automatically so
  // the dropdown doesn't appear blank when editing an existing product.
  useEffect(() => {
    const catField = config.fields.find((f) => f.type === "categorySelect");
    if (!catField || form[catField.name] || !form.category || !categories.length) return;
    const match = categories.find((c) => c.name === form.category);
    if (match) setForm((f) => ({ ...f, [catField.name]: match._id }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  function set(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleImageUpload(field, file) {
    if (!file) return;
    setUploading(field);
    try {
      const body = new FormData();
      body.append("image", file);
      // Tell the backend which file this is replacing so it can clean up the
      // old GridFS-stored image instead of leaving it orphaned in storage.
      if (form[field]) body.append("replaces", form[field]);
      const res = await api.post("/upload", body, { headers: { "Content-Type": "multipart/form-data" } });
      set(field, res.data.data.url);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Image upload failed. Please try a JPG, PNG or WEBP under 5MB.");
    } finally {
      setUploading(null);
    }
  }

  return (
    <Modal title={form._id ? `Edit ${config.emptyLabel}` : `Add ${config.emptyLabel}`} onClose={onCancel} wide>
      <form
        className="a-form"
        onSubmit={(e) => { e.preventDefault(); onSave(form); }}
      >
        {config.fields.map((field) => {
          if (field.type === "checkbox") {
            return <ACheckbox key={field.name} label={field.label} checked={form[field.name]} onChange={(v) => set(field.name, v)} />;
          }
          if (field.type === "categorySelect") {
            return (
              <ASelect
                key={field.name}
                label={field.label}
                required={field.required}
                value={form[field.name]}
                onChange={(v) => set(field.name, v)}
                options={categories.map((c) => ({ value: c._id, label: c.name }))}
              />
            );
          }
          if (field.type === "image") {
            return (
              <div key={field.name} className="a-field">
                <span>{field.label}</span>
                <div className="a-image-input">
                  <input type="text" placeholder="Image URL" value={form[field.name] || ""} onChange={(e) => set(field.name, e.target.value)} />
                  <label className="btn outline small">
                    <Upload size={14} /> {uploading === field.name ? "Uploading..." : "Upload"}
                    <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => handleImageUpload(field.name, e.target.files[0])} />
                  </label>
                </div>
                {form[field.name] && <img src={resolveImageUrl(form[field.name])} alt="" className="a-image-preview" onError={(e) => { e.target.style.display = "none"; }} />}
              </div>
            );
          }
          return (
            <AField
              key={field.name}
              label={field.label}
              type={field.type === "number" ? "number" : field.type === "email" ? "email" : "text"}
              value={form[field.name]}
              onChange={(v) => set(field.name, v)}
              required={field.required}
              textarea={field.textarea}
            />
          );
        })}

        <div className="a-modal-actions">
          <button type="button" className="btn outline" onClick={onCancel} disabled={saving}>Cancel</button>
          <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </Modal>
  );
}
