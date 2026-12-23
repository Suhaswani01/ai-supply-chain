import { useState } from "react";
import AdminLayout from "../../components/admin/Layout";
import AddPartModal from "../../components/admin/AddPartModal";
import Toast from "../../components/Toast";
import { useInventory } from "../../hooks/useInventory";
import { readApiError } from "../../services/apiError";
import { formatCurrencyINR } from "../../utils/formatters";

const S = {
  title: { fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 4 },
  sub: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, overflowX: "auto" },
  toolbar: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" },
  search: { background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 6, padding: "7px 12px", color: "#0f172a", fontSize: 13, width: 240 },
  btn: (bg) => ({ background: bg, color: "#ffffff", border: "none", padding: "7px 14px", borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer" }),
  th: { textAlign: "left", padding: "10px 12px", color: "#475569", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6, borderBottom: "1px solid #e2e8f0" },
  td: { padding: "11px 12px", color: "#0f172a", fontSize: 13, borderBottom: "1px solid #f1f5f9" },
  badge: (color, bg) => ({ fontSize: 11, padding: "3px 8px", borderRadius: 6, color, background: bg, fontWeight: 600 }),
};

const stockInfo = (status) => {
  if (status === "IN_STOCK") return { color: "#15803d", bg: "#dcfce7", label: "In Stock" };
  if (status === "LOW_STOCK") return { color: "#c2410c", bg: "#ffedd5", label: "Low Stock" };
  return { color: "#b91c1c", bg: "#fee2e2", label: "Out of Stock" };
};

export default function InventoryPage() {
  const { parts, loading, error, handleAdd, handleUpdate, handleDelete } = useInventory();
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [toast, setToast] = useState({ msg: "", type: "success" });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const query = search.trim().toLowerCase();
  const filtered = parts.filter((p) =>
    (p.name || "").toLowerCase().includes(query) ||
    (p.partCode || "").toLowerCase().includes(query) ||
    (p.category || "").toLowerCase().includes(query)
  );

  const onDelete = async (part) => {
    if (!window.confirm(`Delete "${part.name}"? Related purchase orders will also be removed.`)) return;
    try {
      await handleDelete(part.id);
      showToast("Part deleted successfully.");
    } catch (err) {
      showToast(readApiError(err, "Failed to delete part."), "error");
    }
  };

  return (
    <AdminLayout>
      <Toast {...toast} />
      <div style={S.title}>Inventory Management</div>
      <div style={S.sub}>Add, update, and remove inventory parts</div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div style={S.card}>
        <div style={S.toolbar}>
          <input
            style={S.search}
            placeholder="Search by name, code, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button style={S.btn("#2563eb")} onClick={() => setShowAddModal(true)}>
            + Add Part
          </button>
        </div>

        {loading ? (
          <div style={{ color: "#64748b", padding: 24, textAlign: "center", fontSize: 13 }}>Loading inventory...</div>
        ) : filtered.length === 0 ? (
          <div style={{ color: "#64748b", padding: 32, textAlign: "center", fontSize: 13 }}>No parts found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Part Code", "Name", "Category", "Quantity", "Unit Price", "Supplier", "Status", "Actions"].map((h) => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((part) => {
                const { color, bg, label } = stockInfo(part.stockStatus);
                return (
                  <tr key={part.id}>
                    <td style={{ ...S.td, fontFamily: "monospace", color: "#475569" }}>{part.partCode}</td>
                    <td style={{ ...S.td, fontWeight: 500 }}>{part.name}</td>
                    <td style={S.td}>{part.category}</td>
                    <td style={S.td}>{part.quantity}</td>
                    <td style={S.td}>{formatCurrencyINR(part.unitPrice)}</td>
                    <td style={S.td}>{part.supplier?.name || "—"}</td>
                    <td style={S.td}>
                      <span style={S.badge(color, bg)}>{label}</span>
                    </td>
                    <td style={S.td}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          style={{ ...S.btn("#2563eb"), padding: "5px 10px" }}
                          onClick={() => setSelectedPart(part)}
                        >
                          Edit
                        </button>
                        <button
                          style={{ ...S.btn("#dc2626"), padding: "5px 10px" }}
                          onClick={() => onDelete(part)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <AddPartModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={async (data) => {
          await handleAdd(data);
          showToast("Part added successfully.");
        }}
      />

      <AddPartModal
        show={Boolean(selectedPart)}
        editData={selectedPart}
        onClose={() => setSelectedPart(null)}
        onAdd={async (updatedData) => {
          await handleUpdate(selectedPart.id, updatedData);
          showToast("Part updated successfully.");
        }}
      />
    </AdminLayout>
  );
}
