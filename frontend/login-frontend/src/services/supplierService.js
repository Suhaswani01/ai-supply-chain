import api from "./api";

export const getAllSuppliers = () =>
  api.get("/api/suppliers").then((r) => r.data);

export const addSupplier = (supplier) =>
  api.post("/api/suppliers", supplier).then((r) => r.data);

export const updateSupplier = (id, supplier) =>
  api.put(`/api/suppliers/${id}`, supplier).then((r) => r.data);

export const deleteSupplier = (id) =>
  api.delete(`/api/suppliers/${id}`);
