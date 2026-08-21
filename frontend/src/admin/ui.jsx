import React from "react";
import { X } from "lucide-react";

export function AField({ label, value, onChange, type = "text", required = false, placeholder = "", textarea = false, hint = "" }) {
  return (
    <label className="a-field">
      <span>{label}{required && <em>*</em>}</span>
      {textarea ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows={4}
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          onChange={(e) => onChange(type === "number" ? e.target.value : e.target.value)}
          placeholder={placeholder}
          required={required}
        />
      )}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function ASelect({ label, value, onChange, options, required = false }) {
  return (
    <label className="a-field">
      <span>{label}{required && <em>*</em>}</span>
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} required={required}>
        <option value="">Select...</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export function ACheckbox({ label, checked, onChange }) {
  return (
    <label className="a-checkbox">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="a-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`a-modal${wide ? " wide" : ""}`}>
        <div className="a-modal-head">
          <h3>{title}</h3>
          <button type="button" className="a-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="a-modal-body">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ message, onCancel, onConfirm, confirmLabel = "Delete", busy = false }) {
  return (
    <div className="a-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="a-modal confirm">
        <p>{message}</p>
        <div className="a-modal-actions">
          <button type="button" className="btn outline" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="button" className="btn danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function StatusBadge({ active, onLabel = "Active", offLabel = "Inactive" }) {
  return <span className={`a-badge ${active ? "on" : "off"}`}>{active ? onLabel : offLabel}</span>;
}

export function StatusPill({ status }) {
  return <span className={`a-pill status-${status?.toLowerCase()}`}>{status}</span>;
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="a-pagination">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button>
      <span>Page {page} of {pages}</span>
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}

export function EmptyState({ text }) {
  return <div className="a-empty">{text}</div>;
}

export function TableLoading({ colSpan = 6 }) {
  return (
    <tr>
      <td colSpan={colSpan} className="a-table-loading">Loading...</td>
    </tr>
  );
}
