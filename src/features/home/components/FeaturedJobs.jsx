import { Link } from "react-router-dom";
import useFetch from "../../../hooks/useFetch";
import useSavedJobs from "../../jobs/useSavedJobs";
import JobCard from "../../jobs/JobCard";
import { isActiveJob } from "../../../utils";

function FeaturedJobs() {
  const { data: allJobs, loading, error } = useFetch("/jobs?_sort=postedAt&_order=desc");
  const { isSaved, toggleSaved, error: savedError } = useSavedJobs();
  const jobs = (allJobs || []).filter(isActiveJob).slice(0, 6);

  return (
    <section className="home-section bg-soft">
      <div className="container">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <h2 className="section-title h3 mb-1">Featured Jobs</h2>
            <p className="section-sub mb-0">Fresh opportunities picked for you.</p>
          </div>
          <Link to="/jobs" className="view-all">View all</Link>
        </div>

        {(error || savedError) && <p className="text-danger">{savedError || "Could not load jobs. Is json-server running?"}</p>}

        <div className="row g-4">
          {(loading ? Array.from({ length: 3 }) : jobs).map((job, i) => (
            <div className="col-12 col-md-6 col-lg-4" key={job?.id ?? i}>
              {loading ? (
                <div className="job-card placeholder-glow">
                  <span className="placeholder col-12 mb-2"></span>
                  <span className="placeholder col-8 mb-2"></span>
                  <span className="placeholder col-6"></span>
                </div>
              ) : (
                <JobCard
                  job={job}
                  saved={isSaved(job.id)}
                  onToggleSave={toggleSaved}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedJobs;
