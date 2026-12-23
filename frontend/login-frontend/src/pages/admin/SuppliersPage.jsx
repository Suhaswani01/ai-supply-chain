import { useState } from "react";
import AdminLayout from "../../components/admin/Layout";
import AddSupplierModal from "../../components/admin/AddSupplierModal";
import Toast from "../../components/Toast";
import { useSuppliers } from "../../hooks/useSuppliers";
import { readApiError } from "../../services/apiError";

const S = {
  title: { fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 4 },
  sub: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, overflowX: "auto" },
  toolbar: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" },
  search: { background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 6, padding: "7px 12px", color: "#0f172a", fontSize: 13, width: 240 },
  btn: (bg) => ({ background: bg, color: "#ffffff", border: "none", padding: "7px 14px", borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer" }),
  th: { textAlign: "left", padding: "10px 12px", color: "#475569", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6, borderBottom: "1px solid #e2e8f0" },
  td: { padding: "11px 12px", color: "#0f172a", fontSize: 13, borderBottom: "1px solid #f1f5f9" },
};

export default function SuppliersPage() {
  const { suppliers, loading, error, handleAdd, handleUpdate, handleDelete } = useSuppliers();
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [toast, setToast] = useState({ msg: "", type: "success" });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const query = search.trim().toLowerCase();
  const filtered = suppliers.filter((s) =>
    (s.name || "").toLowerCase().includes(query) ||
    (s.email || "").toLowerCase().includes(query) ||
    (s.address || "").toLowerCase().includes(query)
  );

  const onDelete = async (supplier) => {
    if (!window.confirm(`Delete supplier "${supplier.name}"? All parts and purchase orders linked to this supplier will also be deleted.`)) {
      return;
    }
    try {
      await handleDelete(supplier.id);
      showToast("Supplier deleted successfully.");
    } catch (err) {
      showToast(readApiError(err, "Failed to delete supplier."), "error");
    }
  };

  return (
    <AdminLayout>
      <Toast {...toast} />
      <div style={S.title}>Suppliers</div>
      <div style={S.sub}>Manage supplier details, ratings, and status</div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div style={S.card}>
        <div style={S.toolbar}>
          <input
            style={S.search}
            placeholder="Search suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button style={S.btn("#2563eb")} onClick={() => setShowAddModal(true)}>
            + Add Supplier
          </button>
        </div>

        {loading ? (
          <div style={{ color: "#64748b", padding: 24, textAlign: "center", fontSize: 13 }}>Loading suppliers...</div>
        ) : filtered.length === 0 ? (
          <div style={{ color: "#64748b", padding: 32, textAlign: "center", fontSize: 13 }}>No suppliers found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Name", "Email", "Phone", "Address", "Rating", "Status", "Actions"].map((h) => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td style={{ ...S.td, fontWeight: 500 }}>{s.name}</td>
                  <td style={S.td}>{s.email}</td>
                  <td style={S.td}>{s.phone}</td>
                  <td style={S.td}>{s.address}</td>
                  <td style={S.td}>{s.rating != null ? `${Number(s.rating).toFixed(1)}/5` : "—"}</td>
                  <td style={S.td}>
                    <span style={{
                      fontSize: 11,
                      padding: "3px 8px",
                      borderRadius: 6,
                      fontWeight: 600,
                      color: s.status === "ACTIVE" ? "#15803d" : "#475569",
                      background: s.status === "ACTIVE" ? "#dcfce7" : "#e2e8f0",
                    }}>
                      {s.status}
                    </span>
                  </td>
                  <td style={S.td}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        style={{ ...S.btn("#2563eb"), padding: "5px 10px" }}
                        onClick={() => setSelectedSupplier(s)}
                      >
                        Edit
                      </button>
                      <button
                        style={{ ...S.btn("#dc2626"), padding: "5px 10px" }}
                        onClick={() => onDelete(s)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AddSupplierModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={async (data) => {
          await handleAdd(data);
          showToast("Supplier added successfully.");
        }}
      />

      <AddSupplierModal
        show={Boolean(selectedSupplier)}
        editData={selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
        onAdd={async (data) => {
          await handleUpdate(selectedSupplier.id, data);
          showToast("Supplier updated successfully.");
        }}
      />
    </AdminLayout>
  );
}
