import api from "./api";

function parseAiJson(raw) {
  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error("Empty response from AI service");
  }
  const stripped = raw.replace(/```json|```/gi, "").trim();
  const start = stripped.indexOf("{");
  const end = stripped.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI response did not contain valid JSON");
  }
  const parsed = JSON.parse(stripped.slice(start, end + 1));
  if (parsed.error) {
    throw new Error(parsed.error);
  }
  return parsed;
}

export const getAiInsights = async () => {
  const res = await api.get("/api/ai/ai-insights");
  return parseAiJson(res.data?.result);
};

export const getRiskScore = async () => {
  const res = await api.get("/api/ai/risk-scorer");
  return parseAiJson(res.data?.result);
};

export const getForecast = async () => {
  const res = await api.get("/api/ai/forecasting");
  return parseAiJson(res.data?.result);
};
