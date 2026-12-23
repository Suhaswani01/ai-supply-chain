import { useState, useEffect, useCallback } from "react";
import ManagerLayout from "../../components/manager/ManagerLayout";
import AddPartModal from "../../components/admin/AddPartModal";
import Toast from "../../components/Toast";
import { getAllParts, addPart, updatePart } from "../../services/inventoryService";
import { readApiError } from "../../services/apiError";
import { formatCurrencyINR } from "../../utils/formatters";

const statusStyle = (s) => ({
  IN_STOCK: { bg: "#dcfce7", color: "#15803d", bar: "#22c55e", label: "In Stock" },
  LOW_STOCK: { bg: "#ffedd5", color: "#c2410c", bar: "#f97316", label: "Low Stock" },
  OUT_OF_STOCK: { bg: "#fee2e2", color: "#b91c1c", bar: "#ef4444", label: "Out of Stock" },
}[s] || { bg: "#e2e8f0", color: "#475569", bar: "#94a3b8", label: s });

const S = {
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 12, flexWrap: "wrap" },
  title: { fontSize: 22, fontWeight: 700, color: "#0f172a" },
  sub: { fontSize: 13, color: "#64748b", marginTop: 2 },
  controls: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
  input: { background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 6, padding: "7px 12px", color: "#0f172a", fontSize: 13, width: 220 },
  select: { background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 6, padding: "7px 10px", color: "#0f172a", fontSize: 13 },
  addBtn: { padding: "8px 16px", borderRadius: 6, fontSize: 13, fontWeight: 600, background: "#2563eb", border: "none", color: "#ffffff", cursor: "pointer" },
  tableWrap: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, overflowX: "auto" },
  th: { padding: "11px 14px", fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, textAlign: "left", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" },
  td: { padding: "11px 14px", fontSize: 13, color: "#0f172a", borderBottom: "1px solid #f1f5f9" },
  editBtn: { padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: "#2563eb", border: "none", color: "#ffffff", cursor: "pointer" },
};

export default function ManagerInventory() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [toast, setToast] = useState({ msg: "", type: "success" });
  const [showAdd, setShowAdd] = useState(false);
  const [editPart, setEditPart] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const fetchParts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllParts();
      setParts(data);
    } catch (err) {
      showToast(readApiError(err, "Failed to load inventory."), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParts();
  }, [fetchParts]);

  const query = search.trim().toLowerCase();
  const filtered = parts.filter((p) => {
    const matchSearch =
      (p.name || "").toLowerCase().includes(query) ||
      (p.partCode || "").toLowerCase().includes(query) ||
      (p.category || "").toLowerCase().includes(query);
    const matchFilter = filter === "ALL" || p.stockStatus === filter;
    return matchSearch && matchFilter;
  });

  return (
    <ManagerLayout>
      <Toast {...toast} />

      <div style={S.header}>
        <div>
          <div style={S.title}>Inventory</div>
          <div style={S.sub}>{filtered.length} parts shown · Add and update stock items</div>
        </div>
        <div style={S.controls}>
          <input
            style={S.input}
            placeholder="Search parts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select style={S.select} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All Status</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
          <button style={S.addBtn} onClick={() => setShowAdd(true)}>
            + Add Part
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        {["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"].map((s) => {
          const cnt = parts.filter((p) => p.stockStatus === s).length;
          const st = statusStyle(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(filter === s ? "ALL" : s)}
              style={{
                padding: "6px 14px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                background: st.bg,
                color: st.color,
                cursor: "pointer",
                border: filter === s ? `1.5px solid ${st.color}` : "1px solid transparent",
              }}
            >
              {st.label} · {cnt}
            </button>
          );
        })}
      </div>

      <div style={S.tableWrap}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Part Name", "Part Code", "Category", "Qty", "Unit Price", "Status", "Supplier", "Actions"].map((h) => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ ...S.td, textAlign: "center", color: "#64748b", padding: 32 }}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ ...S.td, textAlign: "center", color: "#64748b", padding: 32 }}>No parts found.</td></tr>
            ) : (
              filtered.map((part) => {
                const st = statusStyle(part.stockStatus);
                return (
                  <tr key={part.id}>
                    <td style={{ ...S.td, fontWeight: 500 }}>{part.name}</td>
                    <td style={{ ...S.td, color: "#475569", fontFamily: "monospace" }}>{part.partCode}</td>
                    <td style={S.td}>{part.category}</td>
                    <td style={S.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 52, height: 5, background: "#e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ width: `${Math.min(100, (Number(part.quantity || 0) / 100) * 100)}%`, height: "100%", background: st.bar, borderRadius: 3 }} />
                        </div>
                        <span style={{ color: st.color, fontWeight: 600 }}>{part.quantity}</span>
                      </div>
                    </td>
                    <td style={{ ...S.td, fontWeight: 500 }}>{formatCurrencyINR(part.unitPrice)}</td>
                    <td style={S.td}>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, background: st.bg, color: st.color }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={S.td}>{part.supplier?.name || "—"}</td>
                    <td style={S.td}>
                      <button style={S.editBtn} onClick={() => setEditPart(part)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AddPartModal
        show={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={async (data) => {
          await addPart(data);
          await fetchParts();
          showToast("Part added successfully.");
        }}
      />

      <AddPartModal
        show={Boolean(editPart)}
        editData={editPart}
        onClose={() => setEditPart(null)}
        onAdd={async (data) => {
          await updatePart(editPart.id, data);
          await fetchParts();
          showToast("Part updated successfully.");
        }}
      />
    </ManagerLayout>
  );
}
