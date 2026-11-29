import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import { api } from "../../services/hirehubApi";
import { getAuthenticatedUser } from "../../services/session";

const CATEGORIES = [
  "Technology", "Marketing", "Design", "Sales", "Finance",
  "Healthcare", "Education", "Customer Service", "Engineering", "Operations",
];
const EXP_LEVELS = ["Entry level", "Mid-Senior Level", "Senior Level", "Manager", "Director", "Executive"];
const EDU_LEVELS = ["High School", "Bachelor's Degree", "Master's Degree", "PhD", "Any"];
const EMP_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];

export default function PostJob() {
  const navigate = useNavigate();
  const authUser = getAuthenticatedUser();

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [vacancyCount, setVacancyCount] = useState(1);
  const [workplace, setWorkplace] = useState("On-site");
  const [empType, setEmpType] = useState("Full-time");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);
  const [expLevel, setExpLevel] = useState("");
  const [eduLevel, setEduLevel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [lastSaved, setLastSaved] = useState(null);

  const toastTimer = useRef(null);

  useEffect(() => {
    if (!authUser) navigate("/login");
  }, []);

  function showToast(msg, type = "ok") {
    setToast({ msg, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }

  function addSkill(e) {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      if (!skills.includes(skillInput.trim())) {
        setSkills(prev => [...prev, skillInput.trim()]);
      }
      setSkillInput("");
    }
  }
  function removeSkill(s) { setSkills(prev => prev.filter(x => x !== s)); }

  function validate() {
    if (!title.trim()) return "Job Title is required.";
    if (!category) return "Please select a Category.";
    if (!description.trim()) return "Job Description is required.";
    if (!empType) return "Please select Employment Type.";
    return "";
  }

  async function publish(isDraft = false) {
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setSubmitting(true);

    const payload = {
      title: title.trim(),
      category,
      company: authUser?.name || "My Company",
      companyId: authUser?.id || null,
      salaryMin: salaryMin ? Number(salaryMin) : null,
      salaryMax: salaryMax ? Number(salaryMax) : null,
      salary: salaryMin && salaryMax ? `$${Number(salaryMin).toLocaleString()} – $${Number(salaryMax).toLocaleString()}` : salaryMin ? `From $${Number(salaryMin).toLocaleString()}` : "",
      vacancyCount: Number(vacancyCount) || 1,
      type: empType,
      workplace,
      location: location.trim() || "Remote",
      description: description.trim(),
      skills,
      experienceLevel: expLevel,
      educationLevel: eduLevel,
      draft: isDraft,
      postedAt: new Date().toISOString(),
    };

    try {
      await api.createJob(payload);
      setLastSaved(new Date());
      if (isDraft) {
        showToast("Draft saved successfully!", "ok");
      } else {
        showToast("Job published! Redirecting…", "ok");
        setTimeout(() => navigate("/admin/dashboard"), 1500);
      }
    } catch (e) {
      setError("Failed to save. Is json-server running?");
      showToast("Error saving job.", "err");
    } finally {
      setSubmitting(false);
    }
  }

  // ---- Live Preview helpers ----
  const previewInitials = (authUser?.name || "AC")
    .trim().split(" ").slice(0, 2).map(w => w[0]?.toUpperCase() || "").join("");

  return (
    <AdminLayout>
      {/* Page header */}
      <div style={{ marginBottom: 24 }}>
        <div className="admin-page-title">Create New Job Posting</div>
        <div className="admin-page-sub">Fill in the details below to post a new opening.</div>
      </div>

      {error && <div className="a-alert-err"><i className="fa-solid fa-triangle-exclamation me-2" />{error}</div>}

      <div className="pj-wrap">
        {/* ============ LEFT COLUMN – Form ============ */}
        <div>

          {/* Basic Info */}
          <div className="pj-section">
            <div className="pj-section-title">
              <i className="fa-solid fa-briefcase" /> Basic Information
            </div>
            <div className="pj-row" style={{ marginBottom: 14 }}>
              <div>
                <label className="pj-lbl">Job Title *</label>
                <input className="pj-inp" placeholder="e.g. Senior Product Designer" value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div>
                <label className="pj-lbl">Job Category</label>
                <select className="pj-inp" value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="pj-row">
              <div>
                <label className="pj-lbl">Salary Range (Annual)</label>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input className="pj-inp" placeholder="$ Min" type="number" value={salaryMin} onChange={e => setSalaryMin(e.target.value)} style={{ flex: 1 }} />
                  <span style={{ color: "#94a3b8", fontWeight: 700 }}>–</span>
                  <input className="pj-inp" placeholder="$ Max" type="number" value={salaryMax} onChange={e => setSalaryMax(e.target.value)} style={{ flex: 1 }} />
                </div>
              </div>
              <div>
                <label className="pj-lbl">Vacancy Count</label>
                <input className="pj-inp" type="number" min={1} value={vacancyCount} onChange={e => setVacancyCount(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Location & Type */}
          <div className="pj-section">
            <div className="pj-section-title">
              <i className="fa-solid fa-location-dot" /> Location &amp; Type
            </div>
            <div style={{ marginBottom: 14 }}>
              <label className="pj-lbl">Workplace Type</label>
              <div className="wp-group">
                {["On-site", "Remote", "Hybrid"].map(w => (
                  <button
                    key={w}
                    type="button"
                    className={"wp-btn" + (workplace === w ? " active" : "")}
                    onClick={() => setWorkplace(w)}
                  >
                    <i className={
                      w === "On-site" ? "fa-solid fa-building" :
                      w === "Remote" ? "fa-solid fa-wifi" :
                      "fa-solid fa-code-branch"
                    } />
                    {w}
                  </button>
                ))}
              </div>
            </div>
            <div className="pj-row">
              <div>
                <label className="pj-lbl">Employment Type</label>
                <select className="pj-inp" value={empType} onChange={e => setEmpType(e.target.value)}>
                  {EMP_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="pj-lbl">Office Location</label>
                <input className="pj-inp" placeholder="Search for a city or address" value={location} onChange={e => setLocation(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Detailed Description */}
          <div className="pj-section">
            <div className="pj-section-title">
              <i className="fa-regular fa-file-lines" /> Detailed Description
            </div>
            <label className="pj-lbl">Job Description *</label>
            <textarea
              className="pj-inp"
              rows={8}
              placeholder="Describe the role, responsibilities, and what you're looking for..."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          {/* Requirements */}
          <div className="pj-section">
            <div className="pj-section-title">
              <i className="fa-solid fa-list-check" /> Requirements
            </div>
            <div style={{ marginBottom: 14 }}>
              <label className="pj-lbl">Required Skills</label>
              <div className="skill-chips">
                {skills.map(s => (
                  <span key={s} className="skill-chip">
                    {s}
                    <button onClick={() => removeSkill(s)} type="button">×</button>
                  </span>
                ))}
              </div>
              <input
                className="pj-inp"
                placeholder="Type a skill &amp; press Enter"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={addSkill}
              />
            </div>
            <div className="pj-row">
              <div>
                <label className="pj-lbl">Experience Level</label>
                <select className="pj-inp" value={expLevel} onChange={e => setExpLevel(e.target.value)}>
                  <option value="">Any level</option>
                  {EXP_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="pj-lbl">Education Level</label>
                <select className="pj-inp" value={eduLevel} onChange={e => setEduLevel(e.target.value)}>
                  <option value="">Any</option>
                  {EDU_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ============ RIGHT COLUMN – Live Preview ============ */}
        <div className="preview-sticky">
          <div className="preview-card">
            <div className="preview-card-header">
              <span><i className="fa-solid fa-eye me-1" /> Live Preview</span>
              <span style={{ color: "#0F766E", fontWeight: 700 }}>Candidate View</span>
            </div>
            <div className="preview-card-body">
              <div className="preview-logo">{previewInitials}</div>
              <div className="preview-title">{title || "Job Title"}</div>
              <div className="preview-company">{authUser?.name || "Your Company"}</div>
              <div className="preview-meta">
                {location && <span><i className="fa-solid fa-location-dot me-1" />{location}</span>}
                {workplace && <span>{workplace}</span>}
                {empType && <span>{empType}</span>}
                {salaryMin && salaryMax && <span>${Number(salaryMin).toLocaleString()} – ${Number(salaryMax).toLocaleString()}</span>}
              </div>
              {description && (
                <>
                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", marginBottom: 4 }}>About the role</div>
                  <div className="preview-desc">{description}</div>
                </>
              )}
              {skills.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", marginBottom: 6 }}>Skills</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {skills.slice(0, 4).map(s => (
                      <span key={s} style={{ background: "#f1f5f9", borderRadius: 999, padding: "2px 10px", fontSize: "0.75rem", fontWeight: 600 }}>{s}</span>
                    ))}
                  </div>
                </div>
              )}
              <button className="preview-apply">Apply Now</button>
            </div>
          </div>
          <div className="preview-pro-tip">
            <strong>💡 Pro Tip:</strong> Jobs with detailed requirements get 38% more qualified applicants.
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div className="pj-footer">
        <div className="pj-autosave">
          {lastSaved ? (
            <><i className="fa-solid fa-circle-check" style={{ color: "#059669" }} /> Draft saved {lastSaved.toLocaleTimeString()}</>
          ) : (
            <><i className="fa-regular fa-clock" /> Auto-save enabled</>
          )}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="a-btn-out" onClick={() => publish(true)} disabled={submitting}>
            Save Draft
          </button>
          <button className="a-btn" onClick={() => publish(false)} disabled={submitting}>
            {submitting ? "Publishing..." : <><i className="fa-solid fa-paper-plane" /> Publish Job</>}
          </button>
        </div>
      </div>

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
