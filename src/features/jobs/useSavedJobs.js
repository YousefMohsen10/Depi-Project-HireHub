import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../../services/hirehubApi";
import { getAuthenticatedUser } from "../../services/session";

export default function useSavedJobs() {
  const navigate = useNavigate();
  const location = useLocation();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const saved = await api.getSavedJobs();
    setSavedJobs(saved);
    return saved;
  }, []);

  useEffect(() => {
    let active = true;
    api.getSavedJobs()
      .then((saved) => active && setSavedJobs(saved))
      .catch(() => active && setError("Couldn't load saved jobs."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const isSaved = useCallback((jobId) =>
    savedJobs.some((item) => String(item.jobId) === String(jobId)), [savedJobs]);

  const removeSavedRecord = useCallback(async (recordId) => {
    setError("");
    try {
      await api.removeSavedJob(recordId);
      await refresh();
    } catch {
      setError("Couldn't remove this saved job. Please try again.");
    }
  }, [refresh]);

  const clearSavedJobs = useCallback(async () => {
    setError("");
    try {
      await Promise.all(savedJobs.map((item) => api.removeSavedJob(item.id)));
      await refresh();
    } catch {
      setError("Couldn't remove saved jobs. Please try again.");
    }
  }, [refresh, savedJobs]);

  const toggleSaved = useCallback(async (job) => {
    if (!getAuthenticatedUser()) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setError("");
    try {
      const current = savedJobs.find((item) => String(item.jobId) === String(job.id));
      if (current) await api.removeSavedJob(current.id);
      else await api.saveJob(job.id);
      await refresh();
    } catch {
      setError("Couldn't update saved jobs. Please try again.");
    }
  }, [location, navigate, refresh, savedJobs]);

  return { savedJobs, loading, isSaved, toggleSaved, removeSavedRecord, clearSavedJobs, error };
}
