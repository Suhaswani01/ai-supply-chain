import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/Layout";
import { getSystemConfig } from "../../services/userService";
import { readApiError } from "../../services/apiError";

const S = {
  title: { fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 4 },
  sub: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 },
  card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 },
  cardTitle: { fontSize: 15, fontWeight: 600, color: "#0f172a", marginBottom: 14 },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9", fontSize: 13 },
  label: { color: "#64748b" },
  value: { color: "#0f172a", fontWeight: 600 },
  badge: (ok) => ({
    fontSize: 11,
    fontWeight: 600,
    padding: "3px 10px",
    borderRadius: 6,
    background: ok ? "#dcfce7" : "#fee2e2",
    color: ok ? "#15803d" : "#b91c1c",
  }),
};

export default function SettingsPage() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getSystemConfig()
      .then(setConfig)
      .catch((err) => setError(readApiError(err, "Failed to load system settings.")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div style={S.title}>Settings</div>
      <div style={S.sub}>Active backend configuration (managed via environment variables)</div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ color: "#64748b", fontSize: 13 }}>Loading configuration...</div>
      ) : config ? (
        <div style={S.grid}>
          <div style={S.card}>
            <div style={S.cardTitle}>AI Provider Configuration</div>
            <div style={S.row}>
              <span style={S.label}>Provider</span>
              <span style={S.value}>{config.aiProvider}</span>
            </div>
            <div style={S.row}>
              <span style={S.label}>Active Model</span>
              <span style={S.value}>{config.aiModel}</span>
            </div>
            <div style={S.row}>
              <span style={S.label}>API Key Status</span>
              <span style={S.badge(config.aiConfigured)}>
                {config.aiConfigured ? "Configured" : "Not Set"}
              </span>
            </div>
            <div style={{ ...S.row, borderBottom: "none" }}>
              <span style={S.label}>Endpoint</span>
              <span style={{ ...S.value, fontSize: 12, wordBreak: "break-all", textAlign: "right", maxWidth: 260 }}>
                {config.aiEndpoint}
              </span>
            </div>
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Inventory & Auth Defaults</div>
            <div style={S.row}>
              <span style={S.label}>Low Stock Threshold</span>
              <span style={S.value}>{config.lowStockThreshold} units</span>
            </div>
            <div style={{ ...S.row, borderBottom: "none" }}>
              <span style={S.label}>JWT Token Expiration</span>
              <span style={S.value}>{config.jwtExpirationHours} hours</span>
            </div>
          </div>
        </div>
      ) : null}
    </AdminLayout>
  );
}
