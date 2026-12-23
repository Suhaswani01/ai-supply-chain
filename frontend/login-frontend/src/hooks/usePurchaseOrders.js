import { useState, useEffect, useCallback } from "react";
import { getAllPOs, approvePO, rejectPO, createPO } from "../services/poService";
import { readApiError } from "../services/apiError";

export const usePurchaseOrders = () => {
  const [pos, setPOs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPOs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllPOs();
      setPOs(data);
    } catch (err) {
      setError(readApiError(err, "Failed to load purchase orders"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPOs();
  }, [fetchPOs]);

  const handleApprove = async (id) => {
    await approvePO(id);
    await fetchPOs();
  };

  const handleReject = async (id) => {
    await rejectPO(id);
    await fetchPOs();
  };

  const handleCreate = async (po) => {
    await createPO(po);
    await fetchPOs();
  };

  return { pos, loading, error, setError, handleApprove, handleReject, handleCreate, fetchPOs };
};
