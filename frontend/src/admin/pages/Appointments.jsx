import React, { useEffect, useState } from "react";
import { Trash2, Eye, Search } from "lucide-react";
import { api } from "../../api";
import { useToast } from "../Toast";
import { Modal, ConfirmDialog, StatusPill, EmptyState, TableLoading, Pagination } from "../ui";

const TABS = ["All", "Pending", "Confirmed", "Completed", "Cancelled"];

export default function Appointments() {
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
    api.get("/appointments", { params: { status: tab, search, page } })
      .then((res) => {
        setItems(res.data.data.items);
        setPages(res.data.data.pages);
      })
      .catch(() => toast.error("Unable to load appointments."))
      .finally(() => setLoading(false));
  }
  useEffect(load, [tab, page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function updateStatus(item, status) {
    try {
      await api.put(`/appointments/${item._id}/status`, { status });
      toast.success(`Appointment ${status.toLowerCase()}.`);
      load();
    } catch {
      toast.error("Unable to update appointment status.");
    }
  }

  async function handleDelete() {
    setDeletingBusy(true);
    try {
      await api.delete(`/appointments/${deleting._id}`);
      toast.success("Appointment deleted successfully.");
      setDeleting(null);
      load();
    } catch {
      toast.error("Unable to delete appointment.");
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="a-page">
      <div className="a-page-head"><h1>Appointments</h1></div>

      <div className="a-tabs">
        {TABS.map((t) => (
          <button key={t} type="button" className={`a-tab${tab === t ? " active" : ""}`} onClick={() => { setTab(t); setPage(1); }}>
            {t}
          </button>
        ))}
      </div>

      <div className="a-toolbar">
        <div className="a-search">
          <Search size={16} />
          <input placeholder="Search by name, phone, email, ID..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
        </div>
        <button type="button" className="btn outline" onClick={load}>Search</button>
      </div>

      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th>ID</th><th>Patient</th><th>Phone</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableLoading colSpan={8} />
            ) : items.length === 0 ? (
              <tr><td colSpan={8}><EmptyState text="No appointments found." /></td></tr>
            ) : (
              items.map((item) => (
                <tr key={item._id}>
                  <td data-label="ID">{item.appointmentId}</td>
                  <td data-label="Patient">{item.patientName}</td>
                  <td data-label="Phone">{item.phone}</td>
                  <td data-label="Doctor">{item.doctor?.name || "—"}</td>
                  <td data-label="Date">{item.appointmentDate}</td>
                  <td data-label="Time">{item.appointmentTime}</td>
                  <td data-label="Status"><StatusPill status={item.status} /></td>
                  <td data-label="Actions">
                    <div className="a-row-actions">
                      <button type="button" className="a-icon-btn" onClick={() => setViewing(item)} aria-label="View"><Eye size={15} /></button>
                      {item.status === "Pending" && <button type="button" className="btn tiny primary" onClick={() => updateStatus(item, "Confirmed")}>Confirm</button>}
                      {item.status === "Confirmed" && <button type="button" className="btn tiny primary" onClick={() => updateStatus(item, "Completed")}>Complete</button>}
                      {(item.status === "Pending" || item.status === "Confirmed") && <button type="button" className="btn tiny outline" onClick={() => updateStatus(item, "Cancelled")}>Cancel</button>}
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
        <Modal title={`Appointment ${viewing.appointmentId}`} onClose={() => setViewing(null)}>
          <dl className="a-detail-list">
            <dt>Patient</dt><dd>{viewing.patientName}</dd>
            <dt>Phone</dt><dd>{viewing.phone}</dd>
            <dt>Email</dt><dd>{viewing.email || "—"}</dd>
            <dt>Doctor</dt><dd>{viewing.doctor?.name || "—"}</dd>
            <dt>Service</dt><dd>{viewing.service?.name || "—"}</dd>
            <dt>Date</dt><dd>{viewing.appointmentDate}</dd>
            <dt>Time</dt><dd>{viewing.appointmentTime}</dd>
            <dt>Message</dt><dd>{viewing.message || "—"}</dd>
            <dt>Created</dt><dd>{new Date(viewing.createdAt).toLocaleString()}</dd>
            <dt>Status</dt><dd><StatusPill status={viewing.status} /></dd>
          </dl>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          message="Are you sure you want to delete this appointment?"
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
          busy={deletingBusy}
        />
      )}
    </div>
  );
}
