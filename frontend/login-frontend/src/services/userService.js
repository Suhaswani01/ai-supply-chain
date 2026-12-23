import api from "./api";

export const getAllUsers = () =>
  api.get("/api/admin/users").then((r) => r.data);

export const createUser = (user) =>
  api.post("/api/admin/users", user).then((r) => r.data);

export const updateUserRole = (id, role) =>
  api.put(`/api/admin/users/${id}/role`, { role }).then((r) => r.data);

export const deleteUser = (id) =>
  api.delete(`/api/admin/users/${id}`);

export const getSystemConfig = () =>
  api.get("/api/admin/config").then((r) => r.data);
