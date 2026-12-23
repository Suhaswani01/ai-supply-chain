import { useState, useEffect } from "react";
import { readApiError } from "../../services/apiError";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  rating: "",
  status: "ACTIVE",
};

const S = {
  overlay: { position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24, width: 440, maxWidth: "92vw", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" },
  title: { fontSize: 17, fontWeight: 600, color: "#0f172a", marginBottom: 18 },
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  label: { fontSize: 12, color: "#475569", marginBottom: 4, display: "block", fontWeight: 500 },
  input: { width: "100%", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 6, padding: "8px 10px", color: "#0f172a", fontSize: 13, boxSizing: "border-box", marginBottom: 14 },
  btns: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 },
  btn: (bg, color = "white") => ({ background: bg, color, border: "none", padding: "8px 16px", borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer" }),
  error: { background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", fontSize: 12, padding: "8px 12px", borderRadius: 6, marginBottom: 14 },
};

const PHONE_REGEX = /^[0-9+\-\s()]{10,20}$/;

export default function AddSupplierModal({ show, onClose, onAdd, editData = null }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(editData);

  useEffect(() => {
    if (!show) return;
    setError("");
    if (editData) {
      setForm({
        name: editData.name || "",
        email: editData.email || "",
        phone: editData.phone || "",
        address: editData.address || "",
        rating: editData.rating ?? "",
        status: editData.status || "ACTIVE",
      });
    } else {
      setForm(emptyForm);
    }
  }, [show, editData]);

  if (!show) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    const rating = Number(form.rating);

    if (!name || !email || !phone || !address) {
      setError("Name, email, phone, and address are required.");
      return;
    }
    if (!PHONE_REGEX.test(phone)) {
      setError("Phone must be 10 to 20 valid characters (digits, +, -, spaces).");
      return;
    }
    if (form.rating === "" || Number.isNaN(rating) || rating < 0 || rating > 5) {
      setError("Rating must be between 0 and 5.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await onAdd({
        name,
        email,
        phone,
        address,
        rating,
        status: form.status,
      });
      setForm(emptyForm);
      onClose();
    } catch (err) {
      setError(readApiError(err, "Supplier could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setForm(emptyForm);
    setError("");
    onClose();
  };

  return (
    <div style={S.overlay}>
      <form style={S.modal} onSubmit={handleSubmit} noValidate>
        <div style={S.title}>{isEdit ? "Edit Supplier" : "Add New Supplier"}</div>

        {error && <div style={S.error}>{error}</div>}

        <div style={S.row2}>
          <div>
            <label style={S.label}>Supplier Name *</label>
            <input style={S.input} name="name" value={form.name} onChange={handleChange} placeholder="ABC Traders" />
          </div>
          <div>
            <label style={S.label}>Email *</label>
            <input style={S.input} name="email" type="email" value={form.email} onChange={handleChange} placeholder="abc@traders.com" />
          </div>
        </div>

        <div style={S.row2}>
          <div>
            <label style={S.label}>Phone *</label>
            <input style={S.input} name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
          </div>
          <div>
            <label style={S.label}>Rating (0–5) *</label>
            <input style={S.input} name="rating" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={handleChange} placeholder="4.5" />
          </div>
        </div>

        <div>
          <label style={S.label}>Address *</label>
          <input style={S.input} name="address" value={form.address} onChange={handleChange} placeholder="Mumbai, Maharashtra" />
        </div>

        <div>
          <label style={S.label}>Status</label>
          <select style={S.input} name="status" value={form.status} onChange={handleChange}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <div style={S.btns}>
          <button type="button" style={S.btn("#e2e8f0", "#334155")} onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" style={S.btn(saving ? "#1d4ed8" : "#2563eb")} disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Supplier"}
          </button>
        </div>
      </form>
    </div>
  );
}
