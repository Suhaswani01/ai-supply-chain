import { useState, useEffect, useCallback } from "react";
import ManagerLayout from "./ManagerLayout";
import Toast from "../Toast";
import { getAllSuppliers } from "../../services/supplierService";
import { readApiError } from "../../services/apiError";

const ratingColor = (r) => {
  if (r >= 4) return "#15803d";
  if (r >= 2.5) return "#b45309";
  return "#b91c1c";
};

const renderStars = (r) => {
  const full = Math.min(5, Math.max(0, Math.floor(r || 0)));
  return "★".repeat(full) + "☆".repeat(5 - full);
};

export default function ManagerSuppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState({ msg: "", type: "success" });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllSuppliers();
      setSuppliers(data);
    } catch (err) {
      showToast(readApiError(err, "Failed to load suppliers."), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const query = search.trim().toLowerCase();
  const filtered = suppliers.filter((s) =>
    (s.name || "").toLowerCase().includes(query) ||
    (s.email || "").toLowerCase().includes(query) ||
    (s.address || "").toLowerCase().includes(query)
  );

  const S = {
    header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 12, flexWrap: "wrap" },
    title: { fontSize: 22, fontWeight: 700, color: "#0f172a" },
    sub: { fontSize: 13, color: "#64748b", marginTop: 2 },
    input: { background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 6, padding: "7px 12px", color: "#0f172a", fontSize: 13, width: 240 },
    infoBox: { padding: "10px 14px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 8, fontSize: 12, color: "#1d4ed8", marginBottom: 18 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 },
    card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18 },
    avatar: { width: 42, height: 42, borderRadius: "50%", background: "#dbeafe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 700, color: "#1d4ed8", flexShrink: 0 },
    name: { fontSize: 15, fontWeight: 600, color: "#0f172a" },
    meta: { fontSize: 12, color: "#64748b", marginTop: 2 },
    divider: { height: 1, background: "#f1f5f9", margin: "12px 0" },
    row: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
    label: { fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 },
    value: { fontSize: 12, color: "#0f172a" },
  };

  return (
    <ManagerLayout>
      <Toast {...toast} />

      <div style={S.header}>
        <div>
          <div style={S.title}>Suppliers</div>
          <div style={S.sub}>{filtered.length} suppliers listed (read-only)</div>
        </div>
        <input
          style={S.input}
          placeholder="Search suppliers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={S.infoBox}>
        View only — contact an administrator to add, edit, or remove suppliers.
      </div>

      {loading ? (
        <div style={{ padding: 32, textAlign: "center", color: "#64748b", fontSize: 13 }}>Loading suppliers...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: 48, textAlign: "center", color: "#64748b", fontSize: 13 }}>No suppliers found.</div>
      ) : (
        <div style={S.grid}>
          {filtered.map((sup) => (
            <div key={sup.id} style={S.card}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={S.avatar}>{sup.name?.[0]?.toUpperCase() || "?"}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={S.name}>{sup.name}</div>
                  <div style={S.meta}>{sup.email}</div>
                  <span style={{
                    display: "inline-block",
                    marginTop: 6,
                    fontSize: 10,
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: 6,
                    background: sup.status === "ACTIVE" ? "#dcfce7" : "#e2e8f0",
                    color: sup.status === "ACTIVE" ? "#15803d" : "#475569",
                  }}>
                    {sup.status}
                  </span>
                </div>
              </div>

              <div style={S.divider} />

              <div style={S.row}>
                <span style={S.label}>Phone</span>
                <span style={S.value}>{sup.phone || "—"}</span>
              </div>
              <div style={S.row}>
                <span style={S.label}>Address</span>
                <span style={{ ...S.value, textAlign: "right", maxWidth: 180 }}>{sup.address || "—"}</span>
              </div>
              <div style={S.row}>
                <span style={S.label}>Rating</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: ratingColor(sup.rating), fontSize: 13, letterSpacing: 1 }}>
                    {renderStars(sup.rating)}
                  </span>
                  <span style={{ fontSize: 12, color: ratingColor(sup.rating), fontWeight: 700 }}>
                    {sup.rating != null ? Number(sup.rating).toFixed(1) : "N/A"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </ManagerLayout>
  );
}
