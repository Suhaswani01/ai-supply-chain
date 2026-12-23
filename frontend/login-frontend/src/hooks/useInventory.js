import { useState, useEffect, useCallback } from "react";
import { getAllParts, addPart, updatePart, deletePart } from "../services/inventoryService";
import { readApiError } from "../services/apiError";

export const useInventory = () => {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchParts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllParts();
      setParts(data);
    } catch (err) {
      setError(readApiError(err, "Failed to load inventory parts"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParts();
  }, [fetchParts]);

  const handleAdd = async (part) => {
    await addPart(part);
    await fetchParts();
  };

  const handleUpdate = async (id, part) => {
    await updatePart(id, part);
    await fetchParts();
  };

  const handleDelete = async (id) => {
    await deletePart(id);
    await fetchParts();
  };

  return { parts, loading, error, setError, handleAdd, handleUpdate, handleDelete, fetchParts };
};
