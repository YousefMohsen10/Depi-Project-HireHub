import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useSavedJobs from "../jobs/useSavedJobs";
import { api } from "../../services/hirehubApi";
import { formatSalary, getCompanyLogo, getJobWorkMode, initials, isActiveJob } from "../../utils";
import "./CompanyDetails.css";

const COMPANY_TABS = [
  { id: "about", label: "About" },
  { id: "jobs", label: "Open Jobs" },
  { id: "life", label: "Life at Company" },
];

function CompanyDetails() {
  const { id } = useParams();
  const [state, setState] = useState({ loadedId: null, company: null, jobs: [], error: "" });
  const [activeTab, setActiveTab] = useState("about");
  const { isSaved, toggleSaved, error: savedError } = useSavedJobs();

  useEffect(() => {
    let active = true;
    Promise.all([api.getCompany(id), api.getJobs()])
      .then(([companyData, allJobs]) => {
        if (!active) return;
        const companyJobs = allJobs.filter(
          (job) =>
            isActiveJob(job) &&
            (String(job.companyId) === String(id) ||
              (companyData?.name &&
                String(job.company || "").toLowerCase() === String(companyData.name).toLowerCase()))
        );
        setState({ loadedId: id, company: companyData, jobs: companyJobs, error: "" });
      })
      .catch(() => {
        if (!active) return;
        setState({
          loadedId: id,
          company: null,
          jobs: [],
          error: "Couldn't load this company. Make sure the data server is running.",
        });
      });
    return () => {
      active = false;
    };
  }, [id]);

  const loading = state.loadedId !== id;
  const { company, jobs, error } = state;

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border" role="status" /></div>;
  }

  if (error && !company) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">{error}</div>
        <Link to="/companies">Browse companies</Link>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="container text-center py-5">
        <h1 className="h4">Company not found</h1>
        <Link to="/companies">Browse companies</Link>
      </div>
    );
  }

  const logo = getCompanyLogo(company.name, company.logo);
  const companyJobsUrl = `/jobs?company=${encodeURIComponent(company.name)}`;
  const perks = Array.isArray(company.lifeAtCompany?.perks) ? company.lifeAtCompany.perks : [];

  return (
    <div className="company-details-page">
      <div className="container pt-4 pb-2">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item">
              <Link to="/companies" className="text-decoration-none main-color">Companies</Link>
            </li>
            <li className="breadcrumb-item active">{company.name}</li>
          </ol>
        </nav>
      </div>

      {company.cover && (
        <div className="cover-wrapper">
          <img src={company.cover} alt="" className="cover-img" />
        </div>
      )}

      <div className="container pb-5">
        {(error || savedError) && <div className="alert alert-warning">{error || savedError}</div>}

        <section className="company-header-card card border-0 shadow-sm p-4 mb-4">
          <div className="d-flex flex-wrap align-items-center gap-3">
            {logo ? (
              <img src={logo} alt={`${company.name} logo`} className="company-header-logo" />
            ) : (
              <div className="company-header-logo d-inline-flex align-items-center justify-content-center fw-bold fs-4">
                {initials(company.name)}
              </div>
            )}
            <div className="flex-grow-1">
              <h1 className="h3 fw-bold mb-1">{company.name}</h1>
              <p className="text-muted mb-0">
                {company.industry || "Employer"} · {company.location || "Location not listed"}
              </p>
              {company.website && (
                <a href={company.website} target="_blank" rel="noreferrer" className="main-color">
                  {company.website.replace(/^https?:\/\//, "")}
                </a>
              )}
            </div>
            <Link to={companyJobsUrl} className="btn btn-main">Browse company jobs</Link>
          </div>

          <div className="tabs mt-4 border-bottom">
            {COMPANY_TABS.map(({ id: tabId, label }) => (
              <button
                key={tabId}
                type="button"
                className={`tab-btn ${activeTab === tabId ? "active" : ""}`}
                onClick={() => setActiveTab(tabId)}
              >
                {tabId === "jobs" ? `${label} (${jobs.length})` : label}
              </button>
            ))}
          </div>
        </section>

        {activeTab === "about" && (
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <section className="card border-0 shadow-sm p-4 h-100">
                <h2 className="h5 fw-bold">About {company.name}</h2>
                <p className="text-muted mb-0">
                  {company.about || company.tagline || `${company.name} is a ${company.industry || "local"} company based in ${company.location || "Egypt"}. Explore its open positions to find your next opportunity.`}
                </p>
              </section>
            </div>
            <div className="col-lg-4">
              <section className="card border-0 shadow-sm p-4 h-100">
                <h2 className="h6 fw-bold">Company details</h2>
                <p className="mb-2"><span className="text-muted">Industry:</span> {company.industry || "—"}</p>
                <p className="mb-2"><span className="text-muted">Location:</span> {company.location || "—"}</p>
                <p className="mb-0"><span className="text-muted">Open jobs:</span> {jobs.length}</p>
              </section>
            </div>
          </div>
        )}

        {activeTab === "life" && (
          <section className="card border-0 shadow-sm p-4 mb-4">
            <h2 className="h5 fw-bold">Life at {company.name}</h2>
            <p className="text-muted mb-0">
              {company.lifeAtCompany?.intro || `Learn more about ${company.name} by visiting its website or exploring its current openings.`}
            </p>
            {perks.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mt-3">
                {perks.map((perk) => <span key={perk} className="perk-badge">{perk}</span>)}
              </div>
            )}
          </section>
        )}

        {activeTab === "jobs" && (
          <section>
            <h2 className="h5 fw-bold mb-3">Open positions at {company.name}</h2>
            {jobs.length === 0 ? (
              <div className="text-muted py-4">There are no open positions listed right now.</div>
            ) : (
              <div className="row g-3">
                {jobs.map((job) => (
                  <div key={job.id} className="col-12 col-lg-6">
                    <article className="card h-100 border shadow-sm p-4">
                      <h3 className="h6 fw-bold">
                        <Link to={`/jobs/${job.id}`} className="text-decoration-none text-dark">{job.title}</Link>
                      </h3>
                      <p className="text-muted mb-2">{job.location} · {job.type} · {getJobWorkMode(job)}</p>
                      <p className="mb-3">{formatSalary(job)}</p>
                      <div className="d-flex gap-2 mt-auto">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => toggleSaved(job)}
                          aria-label={isSaved(job.id) ? "Remove saved job" : "Save job"}
                        >
                          <i className={`${isSaved(job.id) ? "fa-solid main-color" : "fa-regular"} fa-bookmark`} />
                        </button>
                        <Link to={`/jobs/${job.id}`} className="btn btn-main flex-grow-1">View &amp; apply</Link>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default CompanyDetails;
