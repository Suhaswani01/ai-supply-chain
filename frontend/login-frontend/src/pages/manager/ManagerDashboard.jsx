import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ManagerLayout from "../../components/manager/ManagerLayout";
import AddPOModal from "../../components/admin/AddPOModal";
import Toast from "../../components/Toast";
import { getAllParts } from "../../services/inventoryService";
import { getAllPOs, createPO } from "../../services/poService";
import { getAllSuppliers } from "../../services/supplierService";
import { readApiError } from "../../services/apiError";
import { formatCurrencyINR } from "../../utils/formatters";

const stockStyle = (s) => ({
  IN_STOCK: { bg: "#dcfce7", color: "#15803d", bar: "#22c55e", label: "In Stock" },
  LOW_STOCK: { bg: "#ffedd5", color: "#c2410c", bar: "#f97316", label: "Low Stock" },
  OUT_OF_STOCK: { bg: "#fee2e2", color: "#b91c1c", bar: "#ef4444", label: "Out of Stock" },
}[s] || { bg: "#e2e8f0", color: "#475569", bar: "#94a3b8", label: s });

const poStatusStyle = (s) => ({
  PENDING: { bg: "#ffedd5", color: "#c2410c" },
  APPROVED: { bg: "#dcfce7", color: "#15803d" },
  REJECTED: { bg: "#fee2e2", color: "#b91c1c" },
}[s] || { bg: "#e2e8f0", color: "#475569" });

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderTop: `3px solid ${accent}`,
      borderRadius: 10,
      padding: "14px 16px",
      flex: 1,
      minWidth: 180,
    }}>
      <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.7, fontWeight: 600, marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "#0f172a" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [parts, setParts] = useState([]);
  const [pos, setPos] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ msg: "", type: "success" });
  const [showAddPO, setShowAddPO] = useState(false);
  const [preFill, setPreFill] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [p, o, s] = await Promise.all([getAllParts(), getAllPOs(), getAllSuppliers()]);
      setParts(p);
      setPos(o);
      setSuppliers(s);
    } catch (err) {
      showToast(readApiError(err, "Failed to load dashboard data."), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const lowStock = parts.filter((p) => p.stockStatus === "LOW_STOCK" || p.stockStatus === "OUT_OF_STOCK");
  const recentPOs = pos.slice(0, 5);
  const pendingCount = pos.filter((p) => p.status === "PENDING").length;
  const activeSuppliers = suppliers.filter((s) => s.status === "ACTIVE").length;

  const handleRaisePO = (part) => {
    setPreFill({
      partId: part.id,
      supplierId: part.supplier?.status === "ACTIVE" ? part.supplier.id : "",
    });
    setShowAddPO(true);
  };

  const handlePOCreated = async (poData) => {
    await createPO(poData);
    await fetchAll();
    showToast("Purchase order created and awaiting admin approval.");
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    overflow: "hidden",
  };

  const cardHeaderStyle = {
    padding: "14px 18px",
    borderBottom: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  };

  return (
    <ManagerLayout>
      <Toast {...toast} />
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#0f172a" }}>Manager Dashboard</div>
        <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>Monitor low-stock parts and raise purchase orders</div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginBottom: 20 }}>
        <StatCard label="Total Parts" value={loading ? "—" : parts.length} sub="All SKUs" accent="#2563eb" />
        <StatCard label="Low / Out of Stock" value={loading ? "—" : lowStock.length} sub="Need attention" accent="#f59e0b" />
        <StatCard label="Purchase Orders" value={loading ? "—" : pos.length} sub={`${pendingCount} pending`} accent="#7c3aed" />
        <StatCard label="Active Suppliers" value={loading ? "—" : activeSuppliers} sub={`${suppliers.length} total`} accent="#16a34a" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 16 }}>
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>Low Stock Alerts</span>
              {lowStock.length > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, background: "#fee2e2", color: "#b91c1c", padding: "2px 8px", borderRadius: 10 }}>
                  {lowStock.length}
                </span>
              )}
            </div>
            <button onClick={() => navigate("/manager/inventory")} style={{ background: "none", border: "none", fontSize: 12, fontWeight: 600, color: "#2563eb", cursor: "pointer" }}>
              View All
            </button>
          </div>
          <div style={{ maxHeight: 340, overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: 20, color: "#64748b", fontSize: 13 }}>Loading...</div>
            ) : lowStock.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "#64748b", fontSize: 13 }}>All parts are well stocked.</div>
            ) : (
              lowStock.map((part) => {
                const st = stockStyle(part.stockStatus);
                const pct = Math.min(100, (Number(part.quantity || 0) / 50) * 100);
                return (
                  <div key={part.id} style={{ padding: "12px 18px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", marginBottom: 2 }}>{part.name}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>{part.partCode} · {part.category}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ flex: 1, height: 5, background: "#e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ width: `${pct}%`, height: "100%", background: st.bar, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 11, color: st.color, fontWeight: 600 }}>{part.quantity} units</span>
                      </div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 6, background: st.bg, color: st.color }}>{st.label}</span>
                    <button
                      onClick={() => handleRaisePO(part)}
                      style={{ padding: "5px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, background: "#2563eb", border: "none", color: "#ffffff", cursor: "pointer" }}
                    >
                      Raise PO
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>Recent Purchase Orders</span>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button
                onClick={() => { setPreFill(null); setShowAddPO(true); }}
                style={{ padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, background: "#2563eb", border: "none", color: "#ffffff", cursor: "pointer" }}
              >
                + Create PO
              </button>
              <button onClick={() => navigate("/manager/orders")} style={{ background: "none", border: "none", fontSize: 12, fontWeight: 600, color: "#2563eb", cursor: "pointer" }}>
                All
              </button>
            </div>
          </div>
          <div style={{ maxHeight: 340, overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: 20, color: "#64748b", fontSize: 13 }}>Loading...</div>
            ) : recentPOs.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "#64748b", fontSize: 13 }}>No purchase orders yet.</div>
            ) : (
              recentPOs.map((po) => {
                const st = poStatusStyle(po.status);
                return (
                  <div key={po.id} style={{ padding: "12px 18px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#2563eb", fontFamily: "monospace" }}>{po.poNumber}</div>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                        {po.part?.name || "—"} · {po.quantity} units · {formatCurrencyINR(po.totalAmount)}
                      </div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6, background: st.bg, color: st.color }}>
                      {po.status}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>Inventory Overview</span>
            <button onClick={() => navigate("/manager/inventory")} style={{ background: "none", border: "none", fontSize: 12, fontWeight: 600, color: "#2563eb", cursor: "pointer" }}>
              Manage
            </button>
          </div>
          <div style={{ maxHeight: 260, overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: 20, color: "#64748b", fontSize: 13 }}>Loading...</div>
            ) : parts.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "#64748b", fontSize: 13 }}>No parts available.</div>
            ) : (
              parts.slice(0, 8).map((part) => {
                const st = stockStyle(part.stockStatus);
                return (
                  <div key={part.id} style={{ padding: "10px 18px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#0f172a" }}>{part.name}</div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{part.partCode}</div>
                    </div>
                    <span style={{ fontSize: 12, color: "#475569" }}>{part.quantity} units</span>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 6, background: st.bg, color: st.color }}>{st.label}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>Suppliers</span>
            <button onClick={() => navigate("/manager/suppliers")} style={{ background: "none", border: "none", fontSize: 12, fontWeight: 600, color: "#2563eb", cursor: "pointer" }}>
              View All
            </button>
          </div>
          <div style={{ maxHeight: 260, overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: 20, color: "#64748b", fontSize: 13 }}>Loading...</div>
            ) : suppliers.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "#64748b", fontSize: 13 }}>No suppliers found.</div>
            ) : (
              suppliers.map((sup) => (
                <div key={sup.id} style={{ padding: "11px 18px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%", background: "#dbeafe",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 700, color: "#1d4ed8", flexShrink: 0,
                  }}>
                    {sup.name?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#0f172a" }}>{sup.name}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{sup.email}</div>
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 6,
                    background: sup.status === "ACTIVE" ? "#dcfce7" : "#e2e8f0",
                    color: sup.status === "ACTIVE" ? "#15803d" : "#475569",
                  }}>
                    {sup.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <AddPOModal
        show={showAddPO}
        preFill={preFill}
        onClose={() => { setShowAddPO(false); setPreFill(null); }}
        onAdd={handlePOCreated}
      />
    </ManagerLayout>
  );
}
