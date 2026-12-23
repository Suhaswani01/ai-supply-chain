export default function Toast({ msg, type = "success" }) {
  if (!msg) return null;
  const isSuccess = type === "success";
  return (
    <div
      role="status"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        background: isSuccess ? "#14532d" : "#7f1d1d",
        border: `1px solid ${isSuccess ? "#4ade80" : "#f87171"}`,
        color: isSuccess ? "#dcfce7" : "#fee2e2",
        padding: "11px 18px",
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
      }}
    >
      {msg}
    </div>
  );
}
