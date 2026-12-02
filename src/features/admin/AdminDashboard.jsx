import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import { api } from "../../services/hirehubApi";
import { formatDate, getStatusMeta, initials, isActiveJob, matchesEmployerJob, timeAgo } from "../../utils";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    Promise.all([api.getUser(), api.getJobs(), api.getAllApplications()])
      .then(([userData, jobsData, appsData]) => {
        if (!active) return;
        const myJobs = jobsData.filter((j) => matchesEmployerJob(j, userData));
        const myJobIds = new Set(myJobs.map((j) => String(j.id)));
        const myApps = appsData.filter((a) => myJobIds.has(String(a.jobId)));
        setJobs(myJobs);
        setApplications(myApps);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Failed to load data. Is json-server running?");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalPostings = jobs.length;
  const activeJobs = jobs.filter(isActiveJob).length;
  const totalApplicants = applications.length;
  const newApps = applications.filter((a) => now - new Date(a.appliedAt).getTime() < 24 * 60 * 60 * 1000).length;

  const jobsById = {};
  jobs.forEach((j) => {
    jobsById[String(j.id)] = j;
  });

  const sortedApps = [...applications].sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
  const latestApps = sortedApps.slice(0, 5);
  const recentActivity = sortedApps.slice(0, 6).map((a) => ({
    app: a,
    job: jobsById[String(a.jobId)],
    time: timeAgo(a.appliedAt, now),
  }));

  if (loading) {
    return (
      <AdminLayout>
        <div className="a-spinner">
          <div className="spinner-border" style={{ color: "var(--hh-primary)" }} />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {error && <div className="a-alert-err"><i className="fa-solid fa-triangle-exclamation me-2" />{error}</div>}

      <div className="admin-page-title">Dashboard Overview</div>
      <div className="admin-page-sub">Here is what's happening with your job postings today.</div>

      <div className="admin-stats">
        <div className="astat-card">
          <div className="astat-icon"><i className="fa-solid fa-briefcase" /></div>
          <div>
            <div className="astat-val">{totalPostings}</div>
            <div className="astat-label">Total Postings</div>
            <div className="astat-delta up"><i className="fa-solid fa-arrow-trend-up me-1" />Company listings</div>
          </div>
        </div>
        <div className="astat-card">
          <div className="astat-icon orange"><i className="fa-solid fa-bolt" /></div>
          <div>
            <div className="astat-val">{activeJobs}</div>
            <div className="astat-label">Active Jobs</div>
            <div className="astat-delta up"><i className="fa-solid fa-arrow-trend-up me-1" />Open now</div>
          </div>
        </div>
        <div className="astat-card">
          <div className="astat-icon green"><i className="fa-solid fa-users" /></div>
          <div>
            <div className="astat-val">{totalApplicants}</div>
            <div className="astat-label">Total Applicants</div>
            <div className="astat-delta up"><i className="fa-solid fa-arrow-trend-up me-1" />All time</div>
          </div>
        </div>
        <div className="astat-card">
          <div className="astat-icon red"><i className="fa-solid fa-bell" /></div>
          <div>
            <div className="astat-val">{newApps}</div>
            <div className="astat-label">New Applications</div>
            <div className="astat-delta" style={{ color: newApps > 0 ? "#059669" : "#64748b" }}>
              {newApps > 0 ? <><i className="fa-solid fa-arrow-trend-up me-1" />Since yesterday</> : "None today"}
            </div>
          </div>
        </div>
      </div>

      <div className="quick-banner">
        <div>
          <h3>Quick Create Job</h3>
          <p>Need to fill a position urgently? Use our quick create tool to post a job opening in minutes.</p>
        </div>
        <Link to="/admin/post-job" className="btn-create">
          Create Now <i className="fa-solid fa-arrow-right" />
        </Link>
      </div>

      <div className="admin-grid">
        <div className="a-card">
          <div className="a-card-header">
            <div className="a-card-title">Latest Applicants</div>
            <Link to="/admin/applicants" className="a-btn-link" style={{ fontSize: "0.84rem" }}>View All</Link>
          </div>
          {latestApps.length === 0 ? (
            <div className="a-empty" style={{ padding: "32px 20px" }}>
              <div className="a-empty-icon"><i className="fa-regular fa-file-lines" /></div>
              <p style={{ color: "#64748b", fontSize: "0.9rem", margin: 0 }}>No applications yet. Post a job to get started.</p>
            </div>
          ) : (
            <div className="a-tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Applicant Name</th>
                    <th>Applied Job</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {latestApps.map((app) => {
                    const job = jobsById[String(app.jobId)];
                    return (
                      <tr key={app.id}>
                        <td>
                          <div className="cand-row">
                            <div className="cand-avatar">{initials(app.fullName || "?")}</div>
                            <div>
                              <div className="cand-name">{app.fullName || "Unknown"}</div>
                              <div className="cand-email">{app.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: "#334155", fontWeight: 500 }}>{job?.title || "—"}</td>
                        <td style={{ color: "#64748b", whiteSpace: "nowrap" }}>{formatDate(app.appliedAt)}</td>
                        <td><span className={`a-badge ${getStatusMeta(app.status).badge}`}>{app.status}</span></td>
                        <td>
                          <button
                            className="a-btn-link"
                            onClick={() => navigate(`/admin/applicants?id=${app.id}`)}
                          >
                            View →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="a-card">
          <div className="a-card-header">
            <div className="a-card-title">Recent Activity</div>
          </div>
          <div className="activity-list">
            {recentActivity.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>No activity yet.</p>
            ) : (
              recentActivity.map((item, i) => {
                const colors = ["blue", "green", "orange", "purple", "blue", "green"];
                return (
                  <div className="activity-item" key={item.app.id}>
                    <div className={`activity-dot ${colors[i % colors.length]}`} />
                    <div>
                      <div className="activity-text">
                        New application for{" "}
                        <Link to={`/admin/applicants?id=${item.app.id}`}>{item.job?.title || "a job"}</Link>
                      </div>
                      <div className="activity-time">{item.time}</div>
                      {item.app.fullName && (
                        <div className="activity-candidate">
                          <div className="cand-avatar" style={{ width: 24, height: 24, fontSize: "0.65rem" }}>
                            {initials(item.app.fullName)}
                          </div>
                          {item.app.fullName}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <Link to="/admin/applicants" className="a-btn-link" style={{ marginTop: 16, display: "block", textAlign: "center" }}>
            View All Activity
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
