import React, { useEffect, useState } from "react";
import { Trash2, Eye, Search } from "lucide-react";
import { api } from "../../api";
import { useToast } from "../Toast";
import { Modal, ConfirmDialog, StatusPill, EmptyState, TableLoading, Pagination } from "../ui";

const TABS = ["All", "New", "Read", "Replied", "Archived"];

export default function Messages() {
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const toast = useToast();

  function load() {
    setLoading(true);
    api.get("/messages", { params: { status: tab, search, page } })
      .then((res) => {
        setItems(res.data.data.items);
        setPages(res.data.data.pages);
      })
      .catch(() => toast.error("Unable to load messages."))
      .finally(() => setLoading(false));
  }
  useEffect(load, [tab, page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function updateStatus(item, status) {
    try {
      await api.put(`/messages/${item._id}/status`, { status });
      toast.success(`Marked as ${status.toLowerCase()}.`);
      load();
    } catch {
      toast.error("Unable to update status.");
    }
  }

  function openView(item) {
    setViewing(item);
    if (item.status === "New") updateStatus(item, "Read");
  }

  async function handleDelete() {
    setDeletingBusy(true);
    try {
      await api.delete(`/messages/${deleting._id}`);
      toast.success("Message deleted successfully.");
      setDeleting(null);
      load();
    } catch {
      toast.error("Unable to delete message.");
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="a-page">
      <div className="a-page-head"><h1>Contact Messages</h1></div>

      <div className="a-tabs">
        {TABS.map((t) => (
          <button key={t} type="button" className={`a-tab${tab === t ? " active" : ""}`} onClick={() => { setTab(t); setPage(1); }}>{t}</button>
        ))}
      </div>

      <div className="a-toolbar">
        <div className="a-search">
          <Search size={16} />
          <input placeholder="Search by name, email, phone..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
        </div>
        <button type="button" className="btn outline" onClick={load}>Search</button>
      </div>

      <div className="a-table-wrap">
        <table className="a-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Subject</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? (
              <TableLoading colSpan={6} />
            ) : items.length === 0 ? (
              <tr><td colSpan={6}><EmptyState text="No messages found." /></td></tr>
            ) : (
              items.map((item) => (
                <tr key={item._id}>
                  <td data-label="Name">{item.name}</td>
                  <td data-label="Email">{item.email}</td>
                  <td data-label="Phone">{item.phone || "—"}</td>
                  <td data-label="Subject">{item.subject || "—"}</td>
                  <td data-label="Status"><StatusPill status={item.status} /></td>
                  <td data-label="Actions">
                    <div className="a-row-actions">
                      <button type="button" className="a-icon-btn" onClick={() => openView(item)} aria-label="View"><Eye size={15} /></button>
                      {item.status !== "Replied" && <button type="button" className="btn tiny primary" onClick={() => updateStatus(item, "Replied")}>Mark Replied</button>}
                      {item.status !== "Archived" && <button type="button" className="btn tiny outline" onClick={() => updateStatus(item, "Archived")}>Archive</button>}
                      <button type="button" className="a-icon-btn danger" onClick={() => setDeleting(item)} aria-label="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} pages={pages} onChange={setPage} />

      {viewing && (
        <Modal title="Message" onClose={() => setViewing(null)}>
          <dl className="a-detail-list">
            <dt>Name</dt><dd>{viewing.name}</dd>
            <dt>Email</dt><dd>{viewing.email}</dd>
            <dt>Phone</dt><dd>{viewing.phone || "—"}</dd>
            <dt>Subject</dt><dd>{viewing.subject || "—"}</dd>
            <dt>Message</dt><dd>{viewing.message}</dd>
            <dt>Received</dt><dd>{new Date(viewing.createdAt).toLocaleString()}</dd>
          </dl>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          message="Are you sure you want to delete this message?"
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
          busy={deletingBusy}
        />
      )}
    </div>
  );
}
