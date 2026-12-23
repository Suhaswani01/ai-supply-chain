import { useState, useEffect } from "react";
import { getAllSuppliers } from "../../services/supplierService";
import { readApiError } from "../../services/apiError";

const emptyForm = {
  name: "",
  partCode: "",
  category: "",
  quantity: "",
  unitPrice: "",
  supplierId: "",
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
  hint: { fontSize: 11, color: "#64748b", marginTop: -8, marginBottom: 14 },
};

function computeStockLabel(qtyValue) {
  const qty = Number(qtyValue);
  if (qtyValue === "" || Number.isNaN(qty)) return "Calculated from quantity";
  if (qty <= 0) return "Out of Stock";
  if (qty <= 10) return "Low Stock";
  return "In Stock";
}

export default function AddPartModal({ show, onClose, onAdd, editData = null }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [suppliers, setSuppliers] = useState([]);

  const isEdit = Boolean(editData);

  useEffect(() => {
    if (!show) return;
    getAllSuppliers()
      .then((data) => setSuppliers(data))
      .catch(() => setSuppliers([]));
  }, [show]);

  useEffect(() => {
    if (!show) return;
    setError("");
    if (editData) {
      setForm({
        name: editData.name || "",
        partCode: editData.partCode || "",
        category: editData.category || "",
        quantity: editData.quantity ?? "",
        unitPrice: editData.unitPrice ?? "",
        supplierId: editData.supplier?.id ? String(editData.supplier.id) : "",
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
    const partCode = form.partCode.trim();
    const category = form.category.trim();
    const qty = Number(form.quantity);
    const price = Number(form.unitPrice);

    if (!name || !partCode || !category) {
      setError("Part name, part code, and category are required.");
      return;
    }
    if (form.quantity === "" || !Number.isInteger(qty) || qty < 0) {
      setError("Quantity must be a non-negative whole number.");
      return;
    }
    if (form.unitPrice === "" || Number.isNaN(price) || price < 0) {
      setError("Unit price must be a non-negative number.");
      return;
    }
    if (!form.supplierId) {
      setError("Please select a supplier.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await onAdd({
        name,
        partCode,
        category,
        quantity: qty,
        unitPrice: Number(price.toFixed(2)),
        supplier: { id: Number(form.supplierId) },
      });
      setForm(emptyForm);
      onClose();
    } catch (err) {
      setError(readApiError(err, "Part could not be saved."));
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
        <div style={S.title}>{isEdit ? "Edit Part" : "Add New Part"}</div>

        {error && <div style={S.error}>{error}</div>}

        <div style={S.row2}>
          <div>
            <label style={S.label}>Part Name *</label>
            <input style={S.input} name="name" value={form.name} onChange={handleChange} placeholder="Engine Filter" />
          </div>
          <div>
            <label style={S.label}>Part Code *</label>
            <input style={S.input} name="partCode" value={form.partCode} onChange={handleChange} placeholder="EF-001" />
          </div>
        </div>

        <div style={S.row2}>
          <div>
            <label style={S.label}>Category *</label>
            <input style={S.input} name="category" value={form.category} onChange={handleChange} placeholder="Filters" />
          </div>
          <div>
            <label style={S.label}>Quantity *</label>
            <input style={S.input} name="quantity" type="number" min="0" step="1" value={form.quantity} onChange={handleChange} placeholder="100" />
          </div>
        </div>

        <div style={S.row2}>
          <div>
            <label style={S.label}>Unit Price (₹) *</label>
            <input style={S.input} name="unitPrice" type="number" min="0" step="0.01" value={form.unitPrice} onChange={handleChange} placeholder="500.00" />
          </div>
          <div>
            <label style={S.label}>Supplier *</label>
            <select style={S.input} name="supplierId" value={form.supplierId} onChange={handleChange}>
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.status})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={S.hint}>
          Stock status: <strong>{computeStockLabel(form.quantity)}</strong>
        </div>

        <div style={S.btns}>
          <button type="button" style={S.btn("#e2e8f0", "#334155")} onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" style={S.btn(saving ? "#1d4ed8" : "#2563eb")} disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Part"}
          </button>
        </div>
      </form>
    </div>
  );
}
