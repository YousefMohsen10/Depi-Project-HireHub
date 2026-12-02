import { Link } from "react-router-dom";
import { formatSalary, getCompanyLogo, getJobWorkMode, initials } from "../../utils";

function JobCard({ job, saved, onToggleSave }) {
  const logo = getCompanyLogo(job.company, job.logo);

  return (
    <article className="job-card">
      <div className="d-flex justify-content-between align-items-start">
        <span className="company-logo">
          {logo ? <img src={logo} alt={`${job.company} logo`} /> : initials(job.company)}
        </span>
        <button
          type="button"
          className={`save-btn ${saved ? "saved" : ""}`}
          onClick={() => onToggleSave(job)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
        >
          <i className={`${saved ? "fa-solid" : "fa-regular"} fa-bookmark`} />
        </button>
      </div>

      <h3 className="job-title">{job.title}</h3>
      <div className="job-company">{job.company}</div>

      <ul className="job-meta list-unstyled">
        <li><i className="fa-solid fa-location-dot" /> {job.location}</li>
        <li><i className="fa-solid fa-dollar-sign" /> {formatSalary(job)}</li>
      </ul>

      <div className="d-flex gap-2 flex-wrap mb-3">
        <span className="badge-soft">{job.type}</span>
        <span className="badge-soft">{getJobWorkMode(job)}</span>
      </div>

      <Link to={`/jobs/${job.id}`} className="btn btn-main w-100">View &amp; apply</Link>
    </article>
  );
}

export default JobCard;
