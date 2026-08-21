import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "../../api";
import { useToast } from "../Toast";
import { ConfirmDialog, StatusPill, EmptyState, TableLoading } from "../ui";

const TABS = ["All", "New", "Contacted", "Resolved"];

export default function Emergency() {
  const [tab, setTab] = useState("All");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const toast = useToast();

  function load() {
    setLoading(true);
    api.get("/emergency", { params: { status: tab } })
      .then((res) => setItems(res.data.data))
      .catch(() => toast.error("Unable to load emergency requests."))
      .finally(() => setLoading(false));
  }
  useEffect(load, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  async function updateStatus(item, status) {
    try {
      await api.put(`/emergency/${item._id}/status`, { status });
      toast.success(`Marked as ${status.toLowerCase()}.`);
      load();
    } catch {
      toast.error("Unable to update status.");
    }
  }

  async function handleDelete() {
    setDeletingBusy(true);
    try {
      await api.delete(`/emergency/${deleting._id}`);
      toast.success("Request deleted successfully.");
      setDeleting(null);
      load();
    } catch {
      toast.error("Unable to delete request.");
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="a-page">
      <div className="a-page-head"><h1>Emergency Calls / Requests</h1></div>
      <div className="a-alert info">
        This website does not itself provide emergency medical care. The public Emergency Call button dials the
        phone number configured in <strong>Settings</strong>. Requests submitted here are for follow-up only.
      </div>

      <div className="a-tabs">
        {TABS.map((t) => (
          <button key={t} type="button" className={`a-tab${tab === t ? " active" : ""}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <div className="a-table-wrap">
        <table className="a-table">
          <thead><tr><th>Name</th><th>Phone</th><th>Message</th><th>Received</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? (
              <TableLoading colSpan={6} />
            ) : items.length === 0 ? (
              <tr><td colSpan={6}><EmptyState text="No emergency requests." /></td></tr>
            ) : (
              items.map((item) => (
                <tr key={item._id}>
                  <td data-label="Name">{item.name}</td>
                  <td data-label="Phone">{item.phone}</td>
                  <td data-label="Message">{item.message || "—"}</td>
                  <td data-label="Received">{new Date(item.createdAt).toLocaleString()}</td>
                  <td data-label="Status"><StatusPill status={item.status} /></td>
                  <td data-label="Actions">
                    <div className="a-row-actions">
                      {item.status === "New" && <button type="button" className="btn tiny primary" onClick={() => updateStatus(item, "Contacted")}>Mark Contacted</button>}
                      {item.status !== "Resolved" && <button type="button" className="btn tiny outline" onClick={() => updateStatus(item, "Resolved")}>Resolve</button>}
                      <button type="button" className="a-icon-btn danger" onClick={() => setDeleting(item)} aria-label="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {deleting && (
        <ConfirmDialog
          message="Are you sure you want to delete this request?"
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
          busy={deletingBusy}
        />
      )}
    </div>
  );
}
