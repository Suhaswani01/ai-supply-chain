import { useState } from "react";
import AdminLayout from "../../components/admin/Layout";
import { getRiskScore } from "../../services/aiService";
import { readApiError } from "../../services/apiError";

const LEVEL_STYLE = {
  LOW: { bg: "rgba(34,197,94,0.08)", border: "rgba(34,197,94,0.25)", text: "#4ade80", badge: "rgba(34,197,94,0.18)" },
  MEDIUM: { bg: "rgba(251,191,36,0.08)", border: "rgba(251,191,36,0.25)", text: "#fbbf24", badge: "rgba(251,191,36,0.18)" },
  HIGH: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.25)", text: "#f87171", badge: "rgba(239,68,68,0.18)" },
};

function OverallScoreCard({ score, level }) {
  const s = LEVEL_STYLE[level] || LEVEL_STYLE.MEDIUM;
  const numericScore = Math.min(10, Math.max(0, Number(score) || 0));
  const pct = (numericScore / 10) * 100;
  return (
    <div style={{
      background: "#13161f", border: `1px solid ${s.border}`,
      borderRadius: 12, padding: "20px 24px",
      display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap",
    }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={{ fontSize: 48, fontWeight: 700, color: s.text, lineHeight: 1 }}>{numericScore}</div>
        <div style={{ fontSize: 12, color: "#94a3b8" }}>out of 10</div>
        <div style={{
          fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20,
          background: s.badge, color: s.text, textTransform: "uppercase", letterSpacing: "0.08em",
        }}>{level} RISK</div>
      </div>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontSize: 12, color: "#cbd5e1", marginBottom: 10 }}>Overall Supply Chain Risk</div>
        <div style={{ background: "#1e2433", borderRadius: 6, height: 10, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", borderRadius: 6, background: s.text }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ fontSize: 10, color: "#4ade80" }}>Low Risk (0)</span>
          <span style={{ fontSize: 10, color: "#f87171" }}>High Risk (10)</span>
        </div>
      </div>
    </div>
  );
}

function SupplierCard({ supplier }) {
  const s = LEVEL_STYLE[supplier.level] || LEVEL_STYLE.MEDIUM;
  const pct = Math.min(100, Math.max(0, (Number(supplier.score) || 0) * 10));
  return (
    <div style={{ background: "#0d1117", border: "1px solid #1e2433", borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{supplier.name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: s.text }}>{supplier.score}</span>
          <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 12, background: s.badge, color: s.text }}>
            {supplier.level}
          </span>
        </div>
      </div>
      <div style={{ background: "#1e2433", borderRadius: 4, height: 6, marginBottom: 8 }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 4, background: s.text }} />
      </div>
      <div style={{ fontSize: 11, color: "#94a3b8" }}>
        Rating: {supplier.rating} · {supplier.reason}
      </div>
    </div>
  );
}

function RiskFactorRow({ factor }) {
  const s = LEVEL_STYLE[factor.severity] || LEVEL_STYLE.MEDIUM;
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0", borderBottom: "1px solid #1e2433" }}>
      <div style={{
        width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
        background: s.badge, color: s.text, fontSize: 11, fontWeight: 700,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>{factor.rank}</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{factor.title}</div>
          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: s.badge, color: s.text, fontWeight: 600 }}>
            {factor.severity}
          </span>
        </div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3, lineHeight: 1.5 }}>{factor.description}</div>
      </div>
    </div>
  );
}

function RiskResult({ data }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <OverallScoreCard score={data.overallScore} level={data.overallLevel} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 10, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#60a5fa", fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Supplier Risk Scores
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.suppliers?.map((s, i) => <SupplierCard key={i} supplier={s} />)}
          </div>
        </div>

        <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 10, padding: "16px 18px" }}>
          <div style={{ fontSize: 11, color: "#f87171", fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Top Risk Factors
          </div>
          <div>
            {data.riskFactors?.map((f, i) => <RiskFactorRow key={i} factor={f} />)}
          </div>
        </div>
      </div>

      <div style={{ background: "#13161f", border: "1px solid #1e2433", borderRadius: 10, padding: "16px 18px" }}>
        <div style={{ fontSize: 11, color: "#4ade80", fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Mitigation Recommendations
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
          {data.recommendations?.map((rec, i) => (
            <div key={i} style={{ background: "rgba(34,197,94,0.05)", border: "1px solid rgba(34,197,94,0.15)", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>{rec.title}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.5 }}>{rec.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function RiskScorerPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchRisk = async () => {
    setLoading(true);
    setError("");
    setData(null);
    try {
      const parsed = await getRiskScore();
      setData(parsed);
    } catch (err) {
      setError(readApiError(err, err.message || "Risk analysis failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div style={{ maxWidth: 960 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: 0 }}>Risk Scorer</h2>
            <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
              Evaluate supplier reliability and overall supply chain risk
            </p>
          </div>
          <button onClick={fetchRisk} disabled={loading} style={{
            padding: "9px 22px", borderRadius: 8,
            background: loading ? "#7f1d1d" : "#dc2626",
            border: "none", color: "#ffffff", fontSize: 13,
            fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
          }}>
            {loading ? "Scoring..." : "Run Risk Analysis"}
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
            Calculating supplier and inventory risk scores...
          </div>
        )}

        {data && !loading && <RiskResult data={data} />}

        {!data && !loading && !error && (
          <div style={{
            background: "#ffffff", border: "1px dashed #cbd5e1",
            borderRadius: 10, padding: 48, textAlign: "center", color: "#64748b", fontSize: 14,
          }}>
            Click "Run Risk Analysis" to evaluate supply chain risks.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
