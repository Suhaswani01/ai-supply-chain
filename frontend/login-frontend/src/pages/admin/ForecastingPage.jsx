import { useState } from "react";
import AdminLayout from "../../components/admin/Layout";
import { getForecast } from "../../services/aiService";
import { readApiError } from "../../services/apiError";

const URGENCY = {
  CRITICAL: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.25)", text: "#f87171", badge: "rgba(239,68,68,0.18)" },
  HIGH: { bg: "rgba(251,191,36,0.08)", border: "rgba(251,191,36,0.25)", text: "#fbbf24", badge: "rgba(251,191,36,0.18)" },
  MEDIUM: { bg: "rgba(96,165,250,0.08)", border: "rgba(96,165,250,0.25)", text: "#60a5fa", badge: "rgba(96,165,250,0.18)" },
  LOW: { bg: "rgba(34,197,94,0.06)", border: "rgba(34,197,94,0.2)", text: "#4ade80", badge: "rgba(34,197,94,0.15)" },
};

const DAY_COLOR = { CRITICAL: "#f87171", HIGH: "#fbbf24", MEDIUM: "#60a5fa", LOW: "#4ade80" };

function CriticalPartCard({ part }) {
  const s = URGENCY[part.urgency] || URGENCY.MEDIUM;
  return (
    <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{part.name}</div>
        <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 10, background: s.badge, color: s.text }}>
          {part.urgency}
        </span>
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <div>
          <div style={{ fontSize: 10, color: "#94a3b8", marginBottom: 2 }}>Current Stock</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: s.text }}>{part.currentStock}</div>
        </div>
        <div>
          <div style={{ fontSize: 10, color: "#94a3b8", marginBottom: 2 }}>Days Until Stockout</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: s.text }}>{part.daysUntilStockout}d</div>
        </div>
      </div>
    </div>
  );
}

function DayTimeline({ days }) {
  return (
    <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 10, padding: "16px 18px" }}>
      <div style={{ fontSize: 11, color: "#60a5fa", fontWeight: 700, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        7-Day Risk Timeline
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 120, marginBottom: 12 }}>
        {days?.map((d, i) => {
          const heights = { CRITICAL: 100, HIGH: 75, MEDIUM: 50, LOW: 25 };
          const h = heights[d.riskLevel] || 50;
          const color = DAY_COLOR[d.riskLevel] || "#60a5fa";
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ width: "100%", height: h, borderRadius: "4px 4px 0 0", background: color, opacity: 0.85 }} />
              <div style={{ fontSize: 10, color: "#94a3b8" }}>D{d.day}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {days?.map((d, i) => {
          const color = DAY_COLOR[d.riskLevel] || "#60a5fa";
          return (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 10px", borderRadius: 6, background: "rgba(255,255,255,0.03)" }}>
              <span style={{ fontSize: 10, fontWeight: 700, minWidth: 40, color }}>{d.label}</span>
              <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 8, fontWeight: 600, background: `${color}22`, color }}>
                {d.riskLevel}
              </span>
              <span style={{ fontSize: 11, color: "#94a3b8" }}>{d.note}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ForecastResult({ data }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {data.criticalParts?.length > 0 && (
        <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 10, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#f87171", fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Parts Running Out
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
            {data.criticalParts.map((p, i) => <CriticalPartCard key={i} part={p} />)}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 10, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#fbbf24", fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Reorder Suggestions
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.reorderSuggestions?.map((r, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10,
                padding: "10px 12px", background: "rgba(251,191,36,0.05)",
                border: "1px solid rgba(251,191,36,0.15)", borderRadius: 8,
              }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0", marginBottom: 3 }}>{r.partName}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>{r.reason}</div>
                </div>
                <div style={{
                  flexShrink: 0, fontSize: 14, fontWeight: 700, color: "#fbbf24",
                  background: "rgba(251,191,36,0.12)", padding: "4px 10px", borderRadius: 6,
                }}>+{r.suggestedQuantity}</div>
              </div>
            ))}
          </div>
        </div>

        <DayTimeline days={data.dailyRisk} />
      </div>

      <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 10, padding: "16px 18px" }}>
        <div style={{ fontSize: 11, color: "#4ade80", fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Priority Action List
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.priorityActions?.map((a, i) => (
            <div key={i} style={{
              display: "flex", gap: 12, alignItems: "center",
              padding: "10px 14px", background: "rgba(34,197,94,0.05)",
              border: "1px solid rgba(34,197,94,0.14)", borderRadius: 8,
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                background: "rgba(34,197,94,0.15)", color: "#4ade80",
                fontSize: 11, fontWeight: 700, display: "flex",
                alignItems: "center", justifyContent: "center",
              }}>{a.priority}</div>
              <div style={{ flex: 1, fontSize: 13, color: "#e2e8f0" }}>{a.action}</div>
              <span style={{
                fontSize: 10, padding: "3px 10px", borderRadius: 10, flexShrink: 0,
                background: "rgba(96,165,250,0.12)", color: "#60a5fa", fontWeight: 600,
              }}>{a.deadline}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ForecastingPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchForecast = async () => {
    setLoading(true);
    setError("");
    setData(null);
    try {
      const parsed = await getForecast();
      setData(parsed);
    } catch (err) {
      setError(readApiError(err, err.message || "Forecast failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div style={{ maxWidth: 960 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: 0 }}>Forecasting</h2>
            <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
              7-day inventory demand and restocking forecast powered by Groq LLM
            </p>
          </div>
          <button onClick={fetchForecast} disabled={loading} style={{
            padding: "9px 22px", borderRadius: 8,
            background: loading ? "#14532d" : "#16a34a",
            border: "none", color: "#ffffff", fontSize: 13,
            fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
          }}>
            {loading ? "Forecasting..." : "Run Forecast"}
          </button>
        </div>

        {error && (
          <div style={{
            background: "#fef2f2", border: "1px solid #fca5a5",
            borderRadius: 8, padding: "12px 16px", color: "#b91c1c",
            fontSize: 13, marginBottom: 16,
          }}>{error}</div>
        )}

        {loading && (
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 28, color: "#64748b", fontSize: 13 }}>
            Generating 7-day forecast...
          </div>
        )}

        {data && !loading && <ForecastResult data={data} />}

        {!data && !loading && !error && (
          <div style={{
            background: "#ffffff", border: "1px dashed #cbd5e1",
            borderRadius: 10, padding: 48, textAlign: "center", color: "#64748b", fontSize: 14,
          }}>
            Click "Run Forecast" to generate 7-day stockout risks and reorder suggestions.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
