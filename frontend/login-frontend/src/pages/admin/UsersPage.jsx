import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/Layout";
import Toast from "../../components/Toast";
import { getAllUsers, createUser, updateUserRole, deleteUser } from "../../services/userService";
import { decodeTokenPayload } from "../../services/authService";
import { readApiError } from "../../services/apiError";

const S = {
  title: { fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 4 },
  sub: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, overflowX: "auto" },
  toolbar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  btn: (bg) => ({ background: bg, color: "#ffffff", border: "none", padding: "7px 14px", borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: "pointer" }),
  th: { textAlign: "left", padding: "10px 12px", color: "#475569", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6, borderBottom: "1px solid #e2e8f0" },
  td: { padding: "11px 12px", color: "#0f172a", fontSize: 13, borderBottom: "1px solid #f1f5f9" },
  overlay: { position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24, width: 400, maxWidth: "92vw", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" },
  label: { fontSize: 12, color: "#475569", marginBottom: 4, display: "block", fontWeight: 500 },
  input: { width: "100%", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 6, padding: "8px 10px", color: "#0f172a", fontSize: 13, boxSizing: "border-box", marginBottom: 14 },
  error: { background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", fontSize: 12, padding: "8px 12px", borderRadius: 6, marginBottom: 14 },
};

const ROLE_OPTIONS = [
  { value: "ROLE_ADMIN", label: "Admin" },
  { value: "ROLE_INVENTORY_MANAGER", label: "Inventory Manager" },
  { value: "ROLE_VIEWER", label: "Viewer" },
];

const ROLE_BADGE = {
  ROLE_ADMIN: { color: "#b91c1c", bg: "#fee2e2", label: "Admin" },
  ROLE_INVENTORY_MANAGER: { color: "#15803d", bg: "#dcfce7", label: "Inventory Manager" },
  ROLE_VIEWER: { color: "#1d4ed8", bg: "#dbeafe", label: "Viewer" },
};

const emptyForm = { email: "", password: "", role: "ROLE_INVENTORY_MANAGER" };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "success" });

  const currentEmail = (decodeTokenPayload()?.sub || "").toLowerCase();

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      setError(readApiError(err, "Failed to load users."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const email = form.email.trim();
    if (!email || !email.includes("@")) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 8) {
      setFormError("Password must be at least 8 characters long.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      await createUser({ email, password: form.password, role: form.role });
      setForm(emptyForm);
      setShowAdd(false);
      await fetchUsers();
      showToast("User created successfully.");
    } catch (err) {
      setFormError(readApiError(err, "Failed to create user."));
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (user, role) => {
    try {
      await updateUserRole(user.id, role);
      await fetchUsers();
      showToast(`Updated role for ${user.email}.`);
    } catch (err) {
      showToast(readApiError(err, "Failed to update user role."), "error");
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Remove user "${user.email}"?`)) return;
    try {
      await deleteUser(user.id);
      await fetchUsers();
      showToast("User removed successfully.");
    } catch (err) {
      showToast(readApiError(err, "Failed to remove user."), "error");
    }
  };

  return (
    <AdminLayout>
      <Toast {...toast} />
      <div style={S.title}>User Management</div>
      <div style={S.sub}>Create accounts, update roles, and manage access</div>

      {error && <div style={S.error}>{error}</div>}

      <div style={S.card}>
        <div style={S.toolbar}>
          <span style={{ color: "#475569", fontSize: 13 }}>Total: {users.length} users</span>
          <button style={S.btn("#2563eb")} onClick={() => { setForm(emptyForm); setFormError(""); setShowAdd(true); }}>
            + Add User
          </button>
        </div>

        {loading ? (
          <div style={{ color: "#64748b", padding: 24, textAlign: "center", fontSize: 13 }}>Loading users...</div>
        ) : users.length === 0 ? (
          <div style={{ color: "#64748b", padding: 24, textAlign: "center", fontSize: 13 }}>No users found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Email", "Current Role", "Change Role", "Actions"].map((h) => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const badge = ROLE_BADGE[user.role] || ROLE_BADGE.ROLE_VIEWER;
                const isSelf = user.email.toLowerCase() === currentEmail;
                return (
                  <tr key={user.id}>
                    <td style={{ ...S.td, fontWeight: 500 }}>
                      {user.email}
                      {isSelf && <span style={{ marginLeft: 8, fontSize: 11, color: "#64748b" }}>(You)</span>}
                    </td>
                    <td style={S.td}>
                      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, color: badge.color, background: badge.bg, fontWeight: 600 }}>
                        {badge.label}
                      </span>
                    </td>
                    <td style={S.td}>
                      <select
                        value={user.role}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(user, e.target.value)}
                        style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#f8fafc", fontSize: 12, color: "#0f172a" }}
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </td>
                    <td style={S.td}>
                      <button
                        style={{ ...S.btn("#dc2626"), padding: "5px 10px", opacity: isSelf ? 0.45 : 1, cursor: isSelf ? "not-allowed" : "pointer" }}
                        disabled={isSelf}
                        onClick={() => handleDelete(user)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {showAdd && (
        <div style={S.overlay}>
          <form style={S.modal} onSubmit={handleCreate} noValidate>
            <div style={{ fontSize: 17, fontWeight: 600, color: "#0f172a", marginBottom: 18 }}>Add User</div>
            {formError && <div style={S.error}>{formError}</div>}
            <label style={S.label}>Email *</label>
            <input
              style={S.input}
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="user@company.com"
            />
            <label style={S.label}>Password (min 8 chars) *</label>
            <input
              style={S.input}
              type="password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              placeholder="Enter a strong password"
            />
            <label style={S.label}>Role *</label>
            <select
              style={S.input}
              value={form.role}
              onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" style={{ ...S.btn("#e2e8f0"), color: "#334155" }} onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button type="submit" style={S.btn("#2563eb")} disabled={saving}>
                {saving ? "Creating..." : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
