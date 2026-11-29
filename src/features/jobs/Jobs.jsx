import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../services/hirehubApi";
import useSavedJobs from "./useSavedJobs";
import JobCard from "./JobCard";
import { normalizeCategory } from "../../utils";
import "./Jobs.css";

export default function Jobs() {
  const [params] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isSaved, toggleSaved, error: savedError } = useSavedJobs();

  const keyword = (params.get("keyword") || "").toLowerCase();
  const category = params.get("category") || "";
  const locationFilter = (params.get("location") || "").toLowerCase();
  const company = (params.get("company") || "").toLowerCase();

  useEffect(() => {
    api.getJobs()
      .then(setJobs)
      .catch(() => setError("Couldn't load jobs. Make sure the data server is running."))
      .finally(() => setLoading(false));
  }, []);

  const visibleJobs = useMemo(() => jobs.filter((job) => {
    const searchableText = `${job.title} ${job.company} ${job.description || ""}`.toLowerCase();
    return (!keyword || searchableText.includes(keyword))
      && (!category || normalizeCategory(job.category) === normalizeCategory(category))
      && (!locationFilter || String(job.location || "").toLowerCase().includes(locationFilter))
      && (!company || String(job.company || "").toLowerCase() === company);
  }), [jobs, keyword, category, locationFilter, company]);

  return (
    <div className="jobs-page">
      <div className="container py-5">
        <header className="mb-4">
          <h1 className="h2 fw-bold">Available opportunities</h1>
          <p className="text-muted">Explore open roles from companies hiring now.</p>
        </header>

        <h2 className="h5 fw-bold mb-3">
          {loading ? "Loading jobs…" : `${visibleJobs.length} jobs available`}
        </h2>
        {(error || savedError) && <div className="alert alert-warning">{error || savedError}</div>}
        {!loading && !error && visibleJobs.length === 0 && (
          <div className="text-center text-muted py-5">No jobs are available right now.</div>
        )}

        <div className="row g-4">
          {visibleJobs.map((job) => (
            <div key={job.id} className="col-12 col-md-6 col-lg-4">
              <JobCard job={job} saved={isSaved(job.id)} onToggleSave={toggleSaved} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
