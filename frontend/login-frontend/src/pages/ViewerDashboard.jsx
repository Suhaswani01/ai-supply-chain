import Navbar from "../components/Navbar";

export default function ViewerDashboard() {
  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <div style={{ padding: 32, maxWidth: 800 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#0f172a", margin: 0 }}>
          Viewer Dashboard
        </h1>
        <p style={{ color: "#475569", fontSize: 14, marginTop: 8 }}>
          Your account has read-only viewer access. Contact an administrator if you need inventory or purchase order permissions.
        </p>
      </div>
    </div>
  );
}
