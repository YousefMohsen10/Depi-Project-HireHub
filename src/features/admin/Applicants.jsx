import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import { api } from "../../services/hirehubApi";
import { getAuthenticatedUser } from "../../services/session";

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmt(d) { const x = new Date(d); return months[x.getMonth()] + " " + x.getDate() + ", " + x.getFullYear(); }
function getInitials(name = "") { return name.trim().split(" ").slice(0, 2).map(w => w[0]?.toUpperCase() || "").join(""); }

const STATUS_OPTIONS = ["All", "Applied", "In Review", "Shortlisted", "Interview", "Hired", "Not selected", "Withdrawn"];

function getBadgeClass(status) {
  if (!status) return "new";
  const s = status.toLowerCase();
  if (s === "applied") return "applied";
  if (s === "shortlisted") return "shortlist";
  if (s === "in review") return "review";
  if (s === "interview") return "review";
  if (s === "hired" || s === "mark as hired") return "hired";
  if (s === "not selected" || s === "rejected") return "rejected";
  if (s === "withdrawn") return "withdrawn";
  return "new";
}

const PAGE_SIZE = 8;

export default function Applicants() {
  const navigate = useNavigate();
  const authUser = getAuthenticatedUser();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  // Filters
  const [filterJob, setFilterJob] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Drawer
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);

  const toastTimer = useRef(null);

  useEffect(() => {
    if (!authUser) { navigate("/login"); return; }
    loadData();
  }, []);

  function loadData() {
    Promise.all([api.getAllApplications(), api.getJobs()])
      .then(([appsData, jobsData]) => {
        setApplications(appsData);
        const map = {};
        jobsData.forEach(j => { map[j.id] = j; });
        setJobs(map);
        setLoading(false);
      })
      .catch(() => { setError("Failed to load. Is json-server running?"); setLoading(false); });
  }

  function showToast(msg, type = "ok") {
    setToast({ msg, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }

  async function changeStatus(app, newStatus) {
    setUpdating(true);
    try {
      await api.updateApplicationStatus(app.id, newStatus);
      setApplications(prev => prev.map(a => a.id === app.id ? { ...a, status: newStatus } : a));
      setSelected(prev => prev && prev.id === app.id ? { ...prev, status: newStatus } : prev);
      showToast(`Status updated to "${newStatus}"`, "ok");
    } catch {
      showToast("Failed to update status.", "err");
    } finally {
      setUpdating(false);
    }
  }

  // ---- Unique job titles for filter ----
  const jobOptions = ["All", ...new Set(applications.map(a => jobs[a.jobId]?.title).filter(Boolean))];

  // ---- Filtered list ----
  const filtered = applications.filter(a => {
    const job = jobs[a.jobId];
    const matchJob = filterJob === "All" || job?.title === filterJob;
    const matchStatus = filterStatus === "All" || a.status === filterStatus;
    const text = ((a.fullName || "") + " " + (a.email || "") + " " + (job?.title || "")).toLowerCase();
    const matchSearch = text.includes(search.toLowerCase());
    return matchJob && matchStatus && matchSearch;
  }).sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // ---- Export CSV ----
  function exportCSV() {
    const header = ["Name", "Email", "Phone", "Job", "Applied Date", "Status"];
    const rows = filtered.map(a => [
      a.fullName, a.email, a.phone,
      jobs[a.jobId]?.title || "",
      fmt(a.appliedAt),
      a.status
    ]);
    const csv = [header, ...rows].map(r => r.map(c => `"${(c||"").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "applicants.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return (
    <AdminLayout>
      <div className="a-spinner"><div className="spinner-border" style={{ color: "var(--hh-primary)" }} /></div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div className="admin-page-title">Applicant Management</div>
      <div className="admin-page-sub">View, filter and manage all candidates across your open positions. Track their progress from application to hiring.</div>

      {error && <div className="a-alert-err"><i className="fa-solid fa-triangle-exclamation me-2" />{error}</div>}

      {/* Top action bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div className="a-filters">
          {/* Search */}
          <div className="a-search-wrap">
            <i className="fa-solid fa-magnifying-glass" />
            <input
              className="a-search"
              placeholder="Search applicants, jobs..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          {/* Job filter */}
          <select className="a-select" value={filterJob} onChange={e => { setFilterJob(e.target.value); setPage(1); }}>
            {jobOptions.map(j => <option key={j} value={j}>{j === "All" ? "All Jobs" : j}</option>)}
          </select>

          {/* Status filter */}
          <select className="a-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s === "All" ? "Status: All" : s}</option>)}
          </select>
        </div>

        <button className="a-btn-out" onClick={exportCSV}>
          <i className="fa-solid fa-file-export" /> Export CSV
        </button>
      </div>

      {/* Results count */}
      <div style={{ fontSize: "0.82rem", color: "#64748b", marginBottom: 12 }}>
        Showing <strong>{(currentPage - 1) * PAGE_SIZE + 1}</strong>–<strong>{Math.min(currentPage * PAGE_SIZE, filtered.length)}</strong> of <strong>{filtered.length}</strong> results
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="a-empty">
          <div className="a-empty-icon"><i className="fa-solid fa-users-slash" /></div>
          <h3 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 8 }}>No applicants found</h3>
          <p style={{ color: "#64748b", fontSize: "0.9rem", margin: 0 }}>
            {applications.length === 0
              ? "No applications yet. Post a job to start receiving candidates."
              : "Try adjusting your filters or search term."}
          </p>
        </div>
      ) : (
        <>
          <div className="a-card" style={{ padding: 0 }}>
            <div className="a-tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Candidate Name</th>
                    <th>Job Applied For</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map(app => {
                    const job = jobs[app.jobId];
                    return (
                      <tr key={app.id} style={{ cursor: "pointer" }} onClick={() => setSelected(app)}>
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
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button className="a-btn-link" onClick={() => setSelected(app)}>View</button>
                            <select
                              className="a-select"
                              style={{ padding: "4px 8px", fontSize: "0.78rem", minWidth: "auto" }}
                              value={app.status}
                              onChange={e => changeStatus(app, e.target.value)}
                            >
                              {STATUS_OPTIONS.filter(s => s !== "All").map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="a-pages">
              <button className="a-page-btn" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} className={"a-page-btn" + (currentPage === n ? " active" : "")} onClick={() => setPage(n)}>{n}</button>
              ))}
              <button className="a-page-btn" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>›</button>
            </div>
          )}
        </>
      )}

      {/* ============ Side Drawer ============ */}
      {selected && (
        <>
          <div className="a-drawer-backdrop" onClick={() => setSelected(null)} />
          <div className="a-drawer">
            <div className="a-drawer-head">
              <div>
                <div className="a-drawer-title">{selected.fullName}</div>
                <div className="a-drawer-sub">{jobs[selected.jobId]?.title || "—"}</div>
              </div>
              <button className="a-close-btn" onClick={() => setSelected(null)}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div className="a-drawer-body">
              {/* Current status */}
              <div>
                <div className="a-section-title">Current Status</div>
                <span className={"a-badge " + getBadgeClass(selected.status)} style={{ fontSize: "0.87rem", padding: "5px 14px" }}>
                  {selected.status}
                </span>
              </div>

              {/* Change status actions */}
              <div>
                <div className="a-section-title">Change Status</div>
                <div className="status-actions">
                  <button
                    className="status-btn shortlist"
                    disabled={updating || selected.status === "Shortlisted"}
                    onClick={() => changeStatus(selected, "Shortlisted")}
                  >
                    <i className="fa-solid fa-star" /> Shortlist
                  </button>
                  <button
                    className="status-btn reject"
                    disabled={updating || selected.status === "Not selected"}
                    onClick={() => changeStatus(selected, "Not selected")}
                  >
                    <i className="fa-solid fa-xmark" /> Reject
                  </button>
                </div>
                <div style={{ marginTop: 8 }}>
                  <button
                    className="status-btn hire"
                    style={{ width: "100%" }}
                    disabled={updating || selected.status === "Hired"}
                    onClick={() => changeStatus(selected, "Hired")}
                  >
                    <i className="fa-solid fa-check-double" /> Mark as Hired
                  </button>
                </div>
              </div>

              {/* Contact Info */}
              <div>
                <div className="a-section-title">Contact Information</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="contact-row">
                    <i className="fa-regular fa-envelope" />
                    <span>{selected.email || "—"}</span>
                  </div>
                  <div className="contact-row">
                    <i className="fa-solid fa-phone" />
                    <span>{selected.phone || "—"}</span>
                  </div>
                  {selected.portfolio && (
                    <div className="contact-row">
                      <i className="fa-solid fa-link" />
                      <a href={selected.portfolio} target="_blank" rel="noreferrer" style={{ color: "var(--blue)", wordBreak: "break-all" }}>
                        {selected.portfolio}
                      </a>
                    </div>
                  )}
                  <div className="contact-row">
                    <i className="fa-regular fa-calendar" />
                    <span>Applied {fmt(selected.appliedAt)}</span>
                  </div>
                </div>
              </div>

              {/* Resume */}
              {selected.resumeFileName && (
                <div>
                  <div className="a-section-title">Resume</div>
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, fontSize: "0.87rem" }}>
                    <i className="fa-regular fa-file-pdf" style={{ color: "var(--red)", fontSize: "1.1rem" }} />
                    <span style={{ fontWeight: 600 }}>{selected.resumeFileName}</span>
                  </div>
                </div>
              )}

              {/* Cover Letter */}
              {selected.coverLetter && (
                <div>
                  <div className="a-section-title">Cover Letter</div>
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 14, fontSize: "0.84rem", color: "#334155", whiteSpace: "pre-wrap", lineHeight: 1.6, maxHeight: 180, overflowY: "auto" }}>
                    {selected.coverLetter}
                  </div>
                </div>
              )}

              {/* Applied Job Info */}
              <div>
                <div className="a-section-title">Applied Job</div>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 14px" }}>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: 2 }}>{jobs[selected.jobId]?.title || "—"}</div>
                  <div style={{ color: "#64748b", fontSize: "0.82rem" }}>
                    {jobs[selected.jobId]?.type} · {jobs[selected.jobId]?.workplace} · {jobs[selected.jobId]?.location}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Toast */}
      {toast && (
        <div className={"a-toast " + toast.type}>
          <i className={toast.type === "ok" ? "fa-solid fa-circle-check" : "fa-solid fa-triangle-exclamation"} />
          {toast.msg}
        </div>
      )}
    </AdminLayout>
  );
}
