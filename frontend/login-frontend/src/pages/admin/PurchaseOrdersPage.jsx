import { useState } from "react";
import AdminLayout from "../../components/admin/Layout";
import Toast from "../../components/Toast";
import { usePurchaseOrders } from "../../hooks/usePurchaseOrders";
import { readApiError } from "../../services/apiError";
import { formatCurrencyINR, formatDateIN } from "../../utils/formatters";

const S = {
  title: { fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 4, display: "flex", alignItems: "center", gap: 10 },
  sub: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, overflowX: "auto" },
  toolbar: { display: "flex", justifyContent: "space-between", marginBottom: 16, alignItems: "center", gap: 12, flexWrap: "wrap" },
  tabBtn: (active) => ({
    background: active ? "#2563eb" : "#f1f5f9",
    color: active ? "#ffffff" : "#334155",
    border: active ? "1px solid #2563eb" : "1px solid #cbd5e1",
    padding: "6px 14px",
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
  }),
  th: { textAlign: "left", padding: "10px 12px", color: "#475569", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6, borderBottom: "1px solid #e2e8f0" },
  td: { padding: "11px 12px", color: "#0f172a", fontSize: 13, borderBottom: "1px solid #f1f5f9" },
  emptyBox: { padding: "36px 20px", textAlign: "center", color: "#64748b", fontSize: 13 },
  countBadge: { fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#ffedd5", color: "#c2410c", border: "1px solid #fdba74", fontWeight: 600 },
};

const STATUS_STYLE = {
  PENDING: { color: "#c2410c", bg: "#ffedd5" },
  APPROVED: { color: "#15803d", bg: "#dcfce7" },
  REJECTED: { color: "#b91c1c", bg: "#fee2e2" },
};

export default function PurchaseOrdersPage() {
  const { pos, loading, error, handleApprove, handleReject } = usePurchaseOrders();
  const [filter, setFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState({ msg: "", type: "success" });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const filtered = filter === "ALL" ? pos : pos.filter((p) => p.status === filter);
  const pendingCount = pos.filter((p) => p.status === "PENDING").length;

  const onApprove = async (id) => {
    if (!window.confirm("Approve this purchase order? Inventory quantity will be increased.")) return;
    setActionLoading(`${id}_approve`);
    try {
      await handleApprove(id);
      showToast("Purchase order approved and stock updated.");
    } catch (err) {
      showToast(readApiError(err, "Failed to approve purchase order."), "error");
    } finally {
      setActionLoading(null);
    }
  };

  const onReject = async (id) => {
    if (!window.confirm("Reject this purchase order?")) return;
    setActionLoading(`${id}_reject`);
    try {
      await handleReject(id);
      showToast("Purchase order rejected.");
    } catch (err) {
      showToast(readApiError(err, "Failed to reject purchase order."), "error");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <AdminLayout>
      <Toast {...toast} />
      <div style={S.title}>
        <span>Purchase Orders</span>
        {pendingCount > 0 && <span style={S.countBadge}>{pendingCount} pending</span>}
      </div>
      <div style={S.sub}>Review, approve, or reject purchase orders</div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div style={S.card}>
        <div style={S.toolbar}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["ALL", "PENDING", "APPROVED", "REJECTED"].map((f) => {
              const count = f === "ALL" ? pos.length : pos.filter((p) => p.status === f).length;
              return (
                <button key={f} onClick={() => setFilter(f)} style={S.tabBtn(filter === f)}>
                  {f} ({count})
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 12, color: "#64748b" }}>
            Purchase orders are created by inventory managers
          </div>
        </div>

        {loading ? (
          <div style={S.emptyBox}>Loading purchase orders...</div>
        ) : filtered.length === 0 ? (
          <div style={S.emptyBox}>
            {filter === "PENDING" ? "No pending purchase orders." : `No ${filter.toLowerCase()} purchase orders found.`}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["PO Number", "Part", "Supplier", "Qty", "Amount", "Date", "Status", "Actions"].map((h) => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((po) => {
                const st = STATUS_STYLE[po.status] || STATUS_STYLE.PENDING;
                return (
                  <tr key={po.id}>
                    <td style={{ ...S.td, color: "#2563eb", fontWeight: 600, fontFamily: "monospace" }}>
                      {po.poNumber}
                    </td>
                    <td style={S.td}>
                      <div style={{ fontWeight: 500 }}>{po.part?.name || "—"}</div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{po.part?.partCode || ""}</div>
                    </td>
                    <td style={S.td}>{po.supplier?.name || "—"}</td>
                    <td style={S.td}>{po.quantity}</td>
                    <td style={{ ...S.td, color: "#15803d", fontWeight: 600 }}>
                      {formatCurrencyINR(po.totalAmount)}
                    </td>
                    <td style={{ ...S.td, color: "#64748b", fontSize: 12 }}>
                      {formatDateIN(po.createdAt)}
                    </td>
                    <td style={S.td}>
                      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, color: st.color, background: st.bg, fontWeight: 600 }}>
                        {po.status}
                      </span>
                    </td>
                    <td style={S.td}>
                      {po.status === "PENDING" ? (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            onClick={() => onApprove(po.id)}
                            disabled={actionLoading !== null}
                            style={{
                              background: "#16a34a",
                              color: "#ffffff",
                              border: "none",
                              padding: "5px 11px",
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: 500,
                              cursor: actionLoading !== null ? "not-allowed" : "pointer",
                              opacity: actionLoading !== null ? 0.65 : 1,
                            }}
                          >
                            {actionLoading === `${po.id}_approve` ? "..." : "Approve"}
                          </button>
                          <button
                            onClick={() => onReject(po.id)}
                            disabled={actionLoading !== null}
                            style={{
                              background: "#dc2626",
                              color: "#ffffff",
                              border: "none",
                              padding: "5px 11px",
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: 500,
                              cursor: actionLoading !== null ? "not-allowed" : "pointer",
                              opacity: actionLoading !== null ? 0.65 : 1,
                            }}
                          >
                            {actionLoading === `${po.id}_reject` ? "..." : "Reject"}
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>Completed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
