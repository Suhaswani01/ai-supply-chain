import api from "./api";

export const getAllParts = () =>
  api.get("/api/inventory").then((r) => r.data);

export const getPartById = (id) =>
  api.get(`/api/inventory/${id}`).then((r) => r.data);

export const addPart = (part) =>
  api.post("/api/inventory", part).then((r) => r.data);

export const updatePart = (id, part) =>
  api.put(`/api/inventory/${id}`, part).then((r) => r.data);

export const deletePart = (id) =>
  api.delete(`/api/inventory/${id}`);

export const getLowStockParts = () =>
  api.get("/api/inventory/low-stock").then((r) => r.data);
