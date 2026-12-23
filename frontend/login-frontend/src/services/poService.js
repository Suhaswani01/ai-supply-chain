import api from "./api";

export const getAllPOs = () =>
  api.get("/api/purchase-orders").then((r) => r.data);

export const createPO = (data) =>
  api.post("/api/purchase-orders", data).then((r) => r.data);

export const approvePO = (id) =>
  api.put(`/api/purchase-orders/${id}/approve`).then((r) => r.data);

export const rejectPO = (id) =>
  api.put(`/api/purchase-orders/${id}/reject`).then((r) => r.data);

export const deletePO = (id) =>
  api.delete(`/api/purchase-orders/${id}`);
