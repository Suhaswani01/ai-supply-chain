import { useState, useEffect, useCallback } from "react";
import ManagerLayout from "../../components/manager/ManagerLayout";
import AddPOModal from "../../components/admin/AddPOModal";
import Toast from "../../components/Toast";
import { getAllPOs, createPO } from "../../services/poService";
import { readApiError } from "../../services/apiError";
import { formatCurrencyINR, formatDateIN } from "../../utils/formatters";

const statusMeta = (s) => ({
  PENDING: { bg: "#ffedd5", color: "#c2410c", label: "Pending" },
  APPROVED: { bg: "#dcfce7", color: "#15803d", label: "Approved" },
  REJECTED: { bg: "#fee2e2", color: "#b91c1c", label: "Rejected" },
}[s] || { bg: "#e2e8f0", color: "#475569", label: s });

const TABS = ["ALL", "PENDING", "APPROVED", "REJECTED"];

export default function ManagerPOPage() {
  const [pos, setPos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ msg: "", type: "success" });
  const [showAdd, setShowAdd] = useState(false);
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPOs();
      setPos(data);
    } catch (err) {
      showToast(readApiError(err, "Failed to load purchase orders."), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const query = search.trim().toLowerCase();
  const filtered = pos.filter((po) => {
    const matchTab = tab === "ALL" || po.status === tab;
    const matchSearch =
      (po.poNumber || "").toLowerCase().includes(query) ||
      (po.part?.name || "").toLowerCase().includes(query);
    return matchTab && matchSearch;
  });

  const handleCreated = async (poData) => {
    await createPO(poData);
    await fetchAll();
    showToast("Purchase order created and awaiting admin approval.");
  };

  const counts = {
    ALL: pos.length,
    PENDING: pos.filter((p) => p.status === "PENDING").length,
    APPROVED: pos.filter((p) => p.status === "APPROVED").length,
    REJECTED: pos.filter((p) => p.status === "REJECTED").length,
  };

  const S = {
    th: { padding: "11px 14px", fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, textAlign: "left", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" },
    td: { padding: "11px 14px", fontSize: 13, color: "#0f172a", borderBottom: "1px solid #f1f5f9" },
  };

  return (
    <ManagerLayout>
      <Toast {...toast} />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#0f172a" }}>Purchase Orders</div>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>
            Create purchase orders for admin review and approval
          </div>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          style={{ padding: "8px 18px", borderRadius: 6, fontSize: 13, fontWeight: 600, background: "#2563eb", border: "none", color: "#ffffff", cursor: "pointer" }}
        >
          + Raise PO
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: "6px 14px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                background: tab === t ? "#2563eb" : "#f1f5f9",
                color: tab === t ? "#ffffff" : "#334155",
                border: tab === t ? "1px solid #2563eb" : "1px solid #cbd5e1",
              }}
            >
              {t} ({counts[t]})
            </button>
          ))}
        </div>
        <input
          placeholder="Search by PO# or part..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 6, padding: "7px 12px", color: "#0f172a", fontSize: 13, width: 230 }}
        />
      </div>

      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["PO Number", "Part", "Supplier", "Qty", "Amount", "Status", "Date"].map((h) => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ ...S.td, textAlign: "center", color: "#64748b", padding: 32 }}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ ...S.td, textAlign: "center", color: "#64748b", padding: 36 }}>No purchase orders found.</td></tr>
            ) : (
              filtered.map((po) => {
                const st = statusMeta(po.status);
                return (
                  <tr key={po.id}>
                    <td style={{ ...S.td, fontFamily: "monospace", color: "#2563eb", fontWeight: 600 }}>{po.poNumber}</td>
                    <td style={S.td}>
                      <div style={{ fontWeight: 500 }}>{po.part?.name || "—"}</div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{po.part?.partCode || ""}</div>
                    </td>
                    <td style={S.td}>{po.supplier?.name || "—"}</td>
                    <td style={S.td}>{po.quantity}</td>
                    <td style={{ ...S.td, color: "#15803d", fontWeight: 600 }}>{formatCurrencyINR(po.totalAmount)}</td>
                    <td style={S.td}>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6, background: st.bg, color: st.color }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={{ ...S.td, color: "#64748b", fontSize: 12 }}>{formatDateIN(po.createdAt)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AddPOModal show={showAdd} onClose={() => setShowAdd(false)} onAdd={handleCreated} />
    </ManagerLayout>
  );
}
