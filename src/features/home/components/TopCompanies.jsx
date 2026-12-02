import { Link } from "react-router-dom";
import useFetch from "../../../hooks/useFetch";
import { getCompanyLogo, initials, isActiveJob } from "../../../utils";

function TopCompanies() {
  const { data, loading, error } = useFetch("/companies?_sort=openJobs&_order=desc&_limit=8");
  const { data: jobs } = useFetch("/jobs");

  return (
    <section className="home-section">
      <div className="container">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <h2 className="section-title h3 mb-1">Top Companies Hiring</h2>
            <p className="section-sub mb-0">Companies with the most open roles right now.</p>
          </div>
          <Link to="/companies" className="view-all">View all</Link>
        </div>

        {error && <p className="text-danger">Could not load companies. Is json-server running?</p>}

        <div className="row g-3">
          {(loading ? Array.from({ length: 8 }) : data || []).map((c, i) => (
            <div className="col-6 col-md-4 col-lg-3" key={c?.id ?? i}>
              {loading ? (
                <div className="company-card placeholder-glow">
                  <span className="placeholder col-8"></span>
                </div>
              ) : (
                <Link to={`/companies/${c.id}`} className="company-card">
                  <span className="company-logo lg">
                    {getCompanyLogo(c.name, c.logo) ? (
                      <img src={getCompanyLogo(c.name, c.logo)} alt={`${c.name} logo`} />
                    ) : (
                      initials(c.name)
                    )}
                  </span>
                  <span className="company-name">{c.name}</span>
                  <span className="company-industry">{c.industry}</span>
                  <span className="badge-soft">{jobs ? jobs.filter((job) => isActiveJob(job) && String(job.companyId) === String(c.id)).length : c.openJobs} open jobs</span>
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TopCompanies;
