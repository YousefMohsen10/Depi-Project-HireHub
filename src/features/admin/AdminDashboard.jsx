import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import { api } from "../../services/hirehubApi";
import { getAuthenticatedUser } from "../../services/session";

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmt(d) { const x = new Date(d); return months[x.getMonth()] + " " + x.getDate() + ", " + x.getFullYear(); }
function getInitials(name = "") { return name.trim().split(" ").slice(0, 2).map(w => w[0]?.toUpperCase() || "").join(""); }

function getBadgeClass(status) {
  if (!status) return "new";
  const s = status.toLowerCase();
  if (s === "applied") return "applied";
  if (s === "shortlisted" || s === "in review") return "shortlist";
  if (s === "interview") return "review";
  if (s === "hired" || s === "mark as hired") return "hired";
  if (s === "not selected" || s === "rejected") return "rejected";
  if (s === "withdrawn") return "withdrawn";
  return "new";
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const authUser = getAuthenticatedUser();

  const [jobs, setJobs] = useState([]);
  const [allApplications, setAllApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authUser) { navigate("/login"); return; }
    Promise.all([api.getJobs(), api.getAllApplications()])
      .then(([jobsData, appsData]) => {
        setJobs(jobsData);
        setAllApplications(appsData);
        setLoading(false);
      })
      .catch(() => { setError("Failed to load data. Is json-server running?"); setLoading(false); });
  }, []);

  // ---- Stats ----
  const totalPostings = jobs.length;
  const activeJobs = jobs.filter(j => !j.draft).length;
  const totalApplicants = allApplications.length;
  const newApps = allApplications.filter(a => {
    const d = new Date(a.appliedAt);
    return (Date.now() - d) < 24 * 60 * 60 * 1000;
  }).length;

  // ---- Latest 5 applicants (most recent) ----
  const latestApps = [...allApplications]
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
    .slice(0, 5);

  // Helper: get job title for an application
  const jobsById = {};
  jobs.forEach(j => { jobsById[j.id] = j; });

  // ---- Recent Activity (last 8 events derived from applications) ----
  const recentActivity = [...allApplications]
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
    .slice(0, 6)
    .map(a => {
      const job = jobsById[a.jobId];
      const timeMs = Date.now() - new Date(a.appliedAt).getTime();
      const mins = Math.floor(timeMs / 60000);
      const hours = Math.floor(timeMs / 3600000);
      const days = Math.floor(timeMs / 86400000);
      let time = mins < 60 ? `${mins} mins ago` : hours < 24 ? `${hours} hours ago` : `${days} days ago`;
      return { app: a, job, time };
    });

  if (loading) return (
    <AdminLayout>
      <div className="a-spinner"><div className="spinner-border" style={{ color: "var(--hh-primary)" }} /></div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      {error && <div className="a-alert-err"><i className="fa-solid fa-triangle-exclamation me-2" />{error}</div>}

      <div className="admin-page-title">Dashboard Overview</div>
      <div className="admin-page-sub">Here is what's happening with your job postings today.</div>

      {/* Stats Row */}
      <div className="admin-stats">
        <div className="astat-card">
          <div className="astat-icon"><i className="fa-solid fa-briefcase" /></div>
          <div>
            <div className="astat-val">{totalPostings}</div>
            <div className="astat-label">Total Postings</div>
            <div className="astat-delta up"><i className="fa-solid fa-arrow-trend-up me-1" />Active listings</div>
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

      {/* Quick Create Banner */}
      <div className="quick-banner">
        <div>
          <h3>Quick Create Job</h3>
          <p>Need to fill a position urgently? Use our quick create tool to post a job opening in minutes.</p>
        </div>
        <Link to="/admin/post-job" className="btn-create">
          Create Now <i className="fa-solid fa-arrow-right" />
        </Link>
      </div>

      {/* 2-col grid */}
      <div className="admin-grid">
        {/* Latest Applicants */}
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
                  {latestApps.map(app => {
                    const job = jobsById[app.jobId];
                    return (
                      <tr key={app.id}>
                        <td>
                          <div className="cand-row">
                            <div className="cand-avatar">{getInitials(app.fullName || "?")}</div>
                            <div>
                              <div className="cand-name">{app.fullName || "Unknown"}</div>
                              <div className="cand-email">{app.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: "#334155", fontWeight: 500 }}>{job?.title || "—"}</td>
                        <td style={{ color: "#64748b", whiteSpace: "nowrap" }}>{fmt(app.appliedAt)}</td>
                        <td><span className={"a-badge " + getBadgeClass(app.status)}>{app.status}</span></td>
                        <td>
                          <button
                            className="a-btn-link"
                            onClick={() => navigate("/admin/applicants")}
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

        {/* Recent Activity */}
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
                  <div className="activity-item" key={i}>
                    <div className={"activity-dot " + colors[i % colors.length]} />
                    <div>
                      <div className="activity-text">
                        New application for{" "}
                        <a href="/admin/applicants">{item.job?.title || "a job"}</a>
                      </div>
                      <div className="activity-time">{item.time}</div>
                      {item.app.fullName && (
                        <div className="activity-candidate">
                          <div className="cand-avatar" style={{ width: 24, height: 24, fontSize: "0.65rem" }}>
                            {getInitials(item.app.fullName)}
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
