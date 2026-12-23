import { useState, useEffect, useCallback } from "react";
import { getAllSuppliers, addSupplier, updateSupplier, deleteSupplier } from "../services/supplierService";
import { readApiError } from "../services/apiError";

export const useSuppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllSuppliers();
      setSuppliers(data);
    } catch (err) {
      setError(readApiError(err, "Failed to load suppliers"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const handleAdd = async (supplier) => {
    await addSupplier(supplier);
    await fetchSuppliers();
  };

  const handleUpdate = async (id, supplier) => {
    await updateSupplier(id, supplier);
    await fetchSuppliers();
  };

  const handleDelete = async (id) => {
    await deleteSupplier(id);
    await fetchSuppliers();
  };

  return { suppliers, loading, error, setError, handleAdd, handleUpdate, handleDelete, fetchSuppliers };
};
