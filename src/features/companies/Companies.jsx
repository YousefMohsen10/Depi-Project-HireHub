import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/hirehubApi";
import { getCompanyLogo, initials, isActiveJob } from "../../utils";
import "./Companies.css";

function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getCompanies(), api.getJobs()])
      .then(([companyData, jobsData]) => {
        const activeJobs = jobsData.filter(isActiveJob);
        setCompanies(
          companyData.map((company) => ({
            ...company,
            openJobs: activeJobs.filter(
              (job) =>
                String(job.companyId) === String(company.id) ||
                String(job.company || "").toLowerCase() === String(company.name || "").toLowerCase()
            ).length,
          }))
        );
      })
      .catch(() => setError("Couldn't load companies. Make sure the data server is running."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="companies-page py-5">
      <div className="container">
        <p className="text-muted small mb-1">Discover your next workplace</p>
        <h2 className="fw-bold mb-1">
          Great companies. Better opportunities.
        </h2>
        <p className="text-muted mb-4">
          Explore top employers, discover their culture, and find a team where
          you belong.
        </p>

        <p className="mb-3 fw-semibold">
          {companies.length.toLocaleString()} companies
        </p>

        {error && <div className="alert alert-warning">{error}</div>}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-teal" role="status" />
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center py-5 text-muted">No companies found.</div>
        ) : (
          <div className="row g-4">
            {companies.map((company) => {
              const logo = getCompanyLogo(company.name, company.logo);
              return (
                <div key={company.id} className="col-lg-4 col-md-6">
                  <div className="card h-100 border shadow-sm company-card">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center mb-3">
                        {logo ? (
                          <img src={logo} alt={company.name} className="company-logo me-3" />
                        ) : (
                          <div className="company-logo me-3 d-inline-flex align-items-center justify-content-center fw-bold">
                            {initials(company.name)}
                          </div>
                        )}
                        <div>
                          <h6 className="mb-0 fw-bold">{company.name}</h6>
                          <small className="text-muted">{company.openJobs || 0} open positions</small>
                        </div>
                      </div>
                      <span className="badge industry-badge mb-2">
                        {company.industry}
                      </span>
                      <p className="text-muted small mb-1">
                        <i className="fa-solid fa-location-dot me-1 main-color"></i>
                        {company.location}
                      </p>
                      <p className="text-muted small mb-3">{company.tagline || `Explore ${company.name}'s open roles and learn about the team.`}</p>
                      <Link
                        to={`/companies/${company.id}`}
                        className="btn btn-sm bg-main-color text-white fw-semibold w-100"
                      >
                        View jobs
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Companies;
