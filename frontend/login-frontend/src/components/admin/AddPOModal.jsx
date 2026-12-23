import { useState, useEffect } from "react";
import { getAllParts } from "../../services/inventoryService";
import { getAllSuppliers } from "../../services/supplierService";
import { readApiError } from "../../services/apiError";
import { formatCurrencyINR } from "../../utils/formatters";

const emptyForm = {
  poNumber: "",
  partId: "",
  supplierId: "",
  quantity: "",
};

const S = {
  overlay: { position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24, width: 440, maxWidth: "92vw", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" },
  title: { fontSize: 17, fontWeight: 600, color: "#0f172a", marginBottom: 18 },
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  label: { fontSize: 12, color: "#475569", marginBottom: 4, display: "block", fontWeight: 500 },
  input: { width: "100%", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 6, padding: "8px 10px", color: "#0f172a", fontSize: 13, boxSizing: "border-box", marginBottom: 14 },
  readonly: { width: "100%", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 6, padding: "8px 10px", color: "#0f172a", fontSize: 13, boxSizing: "border-box", marginBottom: 14, fontWeight: 600 },
  btns: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 },
  btn: (bg, color = "white") => ({ background: bg, color, border: "none", padding: "8px 16px", borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer" }),
  error: { background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", fontSize: 12, padding: "8px 12px", borderRadius: 6, marginBottom: 14 },
};

export default function AddPOModal({ show, onClose, onAdd, preFill = null }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [parts, setParts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    if (!show) return;
    getAllParts().then(setParts).catch(() => setParts([]));
    getAllSuppliers().then(setSuppliers).catch(() => setSuppliers([]));
  }, [show]);

  useEffect(() => {
    if (!show) return;
    setError("");
    setForm({
      poNumber: "",
      partId: preFill?.partId ? String(preFill.partId) : "",
      supplierId: preFill?.supplierId ? String(preFill.supplierId) : "",
      quantity: "",
    });
  }, [show, preFill]);

  if (!show) return null;

  const selectedPart = parts.find((p) => p.id === Number(form.partId));
  const qtyNum = Number(form.quantity);
  const calculatedTotal =
    selectedPart && Number.isInteger(qtyNum) && qtyNum > 0
      ? Number(selectedPart.unitPrice) * qtyNum
      : 0;

  const activeSuppliers = suppliers.filter((s) => s.status === "ACTIVE");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "partId" && !prev.supplierId) {
        const part = parts.find((p) => p.id === Number(value));
        if (part?.supplier?.status === "ACTIVE") {
          updated.supplierId = String(part.supplier.id);
        }
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const poNumber = form.poNumber.trim();
    const qty = Number(form.quantity);

    if (!poNumber) {
      setError("PO number is required.");
      return;
    }
    if (!form.partId) {
      setError("Please select a part.");
      return;
    }
    if (!form.supplierId) {
      setError("Please select an active supplier.");
      return;
    }
    if (form.quantity === "" || !Number.isInteger(qty) || qty < 1) {
      setError("Quantity must be a whole number of at least 1.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await onAdd({
        poNumber,
        part: { id: Number(form.partId) },
        supplier: { id: Number(form.supplierId) },
        quantity: qty,
      });
      setForm(emptyForm);
      onClose();
    } catch (err) {
      setError(readApiError(err, "Purchase order could not be created."));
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
        <div style={S.title}>Create Purchase Order</div>

        {error && <div style={S.error}>{error}</div>}

        <div>
          <label style={S.label}>PO Number *</label>
          <input style={S.input} name="poNumber" value={form.poNumber} onChange={handleChange} placeholder="PO-5515" />
        </div>

        <div style={S.row2}>
          <div>
            <label style={S.label}>Part *</label>
            <select style={S.input} name="partId" value={form.partId} onChange={handleChange}>
              <option value="">Select part</option>
              {parts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatCurrencyINR(p.unitPrice)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={S.label}>Supplier (Active only) *</label>
            <select style={S.input} name="supplierId" value={form.supplierId} onChange={handleChange}>
              <option value="">Select supplier</option>
              {activeSuppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={S.row2}>
          <div>
            <label style={S.label}>Quantity *</label>
            <input style={S.input} name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={handleChange} placeholder="10" />
          </div>
          <div>
            <label style={S.label}>Estimated Total</label>
            <div style={S.readonly}>{calculatedTotal > 0 ? formatCurrencyINR(calculatedTotal) : "₹0"}</div>
          </div>
        </div>

        <div style={S.btns}>
          <button type="button" style={S.btn("#e2e8f0", "#334155")} onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" style={S.btn(saving ? "#1d4ed8" : "#2563eb")} disabled={saving}>
            {saving ? "Creating..." : "Create PO"}
          </button>
        </div>
      </form>
    </div>
  );
}
