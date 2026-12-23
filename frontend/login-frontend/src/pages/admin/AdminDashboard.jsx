import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/Layout";
import Toast from "../../components/Toast";
import { useInventory } from "../../hooks/useInventory";
import { usePurchaseOrders } from "../../hooks/usePurchaseOrders";
import { useSuppliers } from "../../hooks/useSuppliers";
import { getAllUsers } from "../../services/userService";
import { readApiError } from "../../services/apiError";
import { formatCompactINR, formatCurrencyINR } from "../../utils/formatters";

const S = {
  title: { fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 4 },
  sub: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14, marginBottom: 22 },
  statCard: (accent) => ({
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderTop: `3px solid ${accent}`,
    borderRadius: 10,
    padding: 16,
  }),
  statLabel: { fontSize: 11, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.7, fontWeight: 600 },
  statValue: { fontSize: 24, fontWeight: 700, color: "#0f172a" },
  statSub: { fontSize: 12, color: "#64748b", marginTop: 4 },
  grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 16 },
  card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18 },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  cardTitle: { fontSize: 15, fontWeight: 600, color: "#0f172a" },
  row: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 0", borderBottom: "1px solid #f1f5f9", fontSize: 13 },
  badge: (color, bg) => ({ fontSize: 11, padding: "2px 8px", borderRadius: 6, color, background: bg, fontWeight: 600 }),
  btn: (bg) => ({ background: bg, color: "#ffffff", border: "none", padding: "5px 11px", borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer" }),
  linkBtn: { background: "none", border: "none", color: "#2563eb", fontSize: 12, fontWeight: 600, cursor: "pointer", padding: 0 },
  barWrap: { flex: 1, background: "#e2e8f0", borderRadius: 4, height: 6, overflow: "hidden" },
};

const stockStyle = (status) => {
  if (status === "IN_STOCK") return { color: "#15803d", bg: "#dcfce7", bar: "#22c55e", label: "In Stock" };
  if (status === "LOW_STOCK") return { color: "#c2410c", bg: "#ffedd5", bar: "#f97316", label: "Low" };
  return { color: "#b91c1c", bg: "#fee2e2", bar: "#ef4444", label: "Out" };
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { parts, loading: partsLoading, error: partsError, fetchParts } = useInventory();
  const { pos, loading: posLoading, error: posError, handleApprove, handleReject } = usePurchaseOrders();
  const { suppliers } = useSuppliers();
  const [userCount, setUserCount] = useState(null);
  const [busyPoId, setBusyPoId] = useState(null);
  const [toast, setToast] = useState({ msg: "", type: "success" });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  useEffect(() => {
    getAllUsers()
      .then((list) => setUserCount(list.length))
      .catch(() => setUserCount(null));
  }, []);

  const pendingPOs = pos.filter((p) => p.status === "PENDING");
  const lowOrOutParts = parts.filter((p) => p.stockStatus !== "IN_STOCK");
  const activeSuppliers = suppliers.filter((s) => s.status === "ACTIVE").length;
  const totalValue = parts.reduce((sum, p) => sum + Number(p.quantity || 0) * Number(p.unitPrice || 0), 0);

  const onApprove = async (id) => {
    setBusyPoId(id);
    try {
      await handleApprove(id);
      await fetchParts();
      showToast("Purchase order approved and inventory updated.");
    } catch (err) {
      showToast(readApiError(err, "Failed to approve purchase order."), "error");
    } finally {
      setBusyPoId(null);
    }
  };

  const onReject = async (id) => {
    setBusyPoId(id);
    try {
      await handleReject(id);
      showToast("Purchase order rejected.");
    } catch (err) {
      showToast(readApiError(err, "Failed to reject purchase order."), "error");
    } finally {
      setBusyPoId(null);
    }
  };

  return (
    <AdminLayout>
      <Toast {...toast} />
      <div style={S.title}>Admin Dashboard</div>
      <div style={S.sub}>Overview of inventory, suppliers, and purchase order approvals</div>

      {(partsError || posError) && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
          {partsError || posError}
        </div>
      )}

      <div style={S.statsGrid}>
        <div style={S.statCard("#2563eb")}>
          <div style={S.statLabel}>Total SKUs</div>
          <div style={S.statValue}>{parts.length.toLocaleString("en-IN")}</div>
          <div style={S.statSub}>{lowOrOutParts.length} need restocking</div>
        </div>
        <div style={S.statCard("#16a34a")}>
          <div style={S.statLabel}>Inventory Value</div>
          <div style={S.statValue}>{formatCompactINR(totalValue)}</div>
          <div style={S.statSub}>{formatCurrencyINR(totalValue)}</div>
        </div>
        <div style={S.statCard("#f59e0b")}>
          <div style={S.statLabel}>Pending POs</div>
          <div style={S.statValue}>{pendingPOs.length}</div>
          <div style={S.statSub}>{pos.length} total orders</div>
        </div>
        <div style={S.statCard("#7c3aed")}>
          <div style={S.statLabel}>Active Suppliers</div>
          <div style={S.statValue}>{activeSuppliers}</div>
          <div style={S.statSub}>
            {userCount !== null ? `${userCount} system users` : `${suppliers.length} total suppliers`}
          </div>
        </div>
      </div>

      <div style={S.grid2}>
        <div style={S.card}>
          <div style={S.cardHeader}>
            <div style={S.cardTitle}>Inventory Snapshot</div>
            <button style={S.linkBtn} onClick={() => navigate("/admin/inventory")}>Manage Inventory</button>
          </div>
          {partsLoading ? (
            <div style={{ color: "#64748b", fontSize: 13 }}>Loading inventory...</div>
          ) : parts.length === 0 ? (
            <div style={{ color: "#64748b", fontSize: 13 }}>No parts in inventory yet.</div>
          ) : (
            parts.slice(0, 6).map((part) => {
              const st = stockStyle(part.stockStatus);
              const pct = Math.min(100, (Number(part.quantity || 0) / 100) * 100);
              return (
                <div key={part.id} style={S.row}>
                  <span style={{ color: "#0f172a", fontWeight: 500, width: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {part.name}
                  </span>
                  <div style={S.barWrap}>
                    <div style={{ width: `${pct}%`, background: st.bar, height: "100%", borderRadius: 4 }} />
                  </div>
                  <span style={{ color: "#475569", fontSize: 12, width: 58, textAlign: "right" }}>
                    {part.quantity} qty
                  </span>
                  <span style={S.badge(st.color, st.bg)}>{st.label}</span>
                </div>
              );
            })
          )}
        </div>

        <div style={S.card}>
          <div style={S.cardHeader}>
            <div style={S.cardTitle}>Pending PO Approvals</div>
            <button style={S.linkBtn} onClick={() => navigate("/admin/purchase-orders")}>View All</button>
          </div>
          {posLoading ? (
            <div style={{ color: "#64748b", fontSize: 13 }}>Loading purchase orders...</div>
          ) : pendingPOs.length === 0 ? (
            <div style={{ color: "#64748b", fontSize: 13 }}>No pending purchase orders.</div>
          ) : (
            pendingPOs.slice(0, 6).map((po) => (
              <div key={po.id} style={S.row}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: "#2563eb", fontWeight: 600, fontFamily: "monospace" }}>{po.poNumber}</div>
                  <div style={{ color: "#64748b", fontSize: 12 }}>
                    {po.part?.name || "—"} · {po.quantity} units
                  </div>
                </div>
                <span style={{ color: "#0f172a", fontWeight: 600 }}>{formatCurrencyINR(po.totalAmount)}</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button style={S.btn("#16a34a")} disabled={busyPoId === po.id} onClick={() => onApprove(po.id)}>
                    Approve
                  </button>
                  <button style={S.btn("#dc2626")} disabled={busyPoId === po.id} onClick={() => onReject(po.id)}>
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={S.card}>
          <div style={S.cardHeader}>
            <div style={S.cardTitle}>Quick Actions</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button style={S.btn("#2563eb")} onClick={() => navigate("/admin/inventory")}>Add / Edit Parts</button>
            <button style={S.btn("#0f766e")} onClick={() => navigate("/admin/suppliers")}>Manage Suppliers</button>
            <button style={S.btn("#4f46e5")} onClick={() => navigate("/admin/users")}>Manage Users</button>
            <button style={S.btn("#334155")} onClick={() => navigate("/admin/settings")}>View Settings</button>
          </div>
        </div>

        <div style={S.card}>
          <div style={S.cardHeader}>
            <div style={S.cardTitle}>AI Supply Chain Tools</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button style={S.btn("#2563eb")} onClick={() => navigate("/admin/ai-insights")}>AI Insights</button>
            <button style={S.btn("#dc2626")} onClick={() => navigate("/admin/risk-scorer")}>Risk Scorer</button>
            <button style={S.btn("#16a34a")} onClick={() => navigate("/admin/forecasting")}>7-Day Forecasting</button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
