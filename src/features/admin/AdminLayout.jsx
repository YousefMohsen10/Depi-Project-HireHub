import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { logout } from "../auth/authService";
import { getAuthenticatedUser } from "../../services/session";
import logo from "../../assets/Brandmark_green.svg";
import "./adminPortal.css";

function getInitials(name = "") {
  return name.trim().split(" ").slice(0, 2).map(w => w[0]?.toUpperCase() || "").join("");
}

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const sync = () => setUser(getAuthenticatedUser());
    sync();
    window.addEventListener("hirehub-auth-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("hirehub-auth-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try { await logout(); } catch { }
    setLoggingOut(false);
    navigate("/");
  }

  const name = user?.name || "Employer";

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <Link to="/admin/dashboard" className="brand">
          <img src={logo} alt="HireHub" height={28} />
          <span>JobPortal</span> <span style={{ color: "#0f2744", fontWeight: 400 }}>Admin</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/admin/dashboard" className={({ isActive }) => isActive ? "active" : ""}>Dashboard</NavLink>
          <NavLink to="/admin/applicants" className={({ isActive }) => isActive ? "active" : ""}>Applicants</NavLink>
          <NavLink to="/jobs" className={({ isActive }) => isActive ? "active" : ""}>Jobs</NavLink>
          <NavLink to="/admin/post-job" className={({ isActive }) => isActive ? "active" : ""}>Create Job</NavLink>
        </nav>

        <div className="topbar-right">
          {user && (
            <div className="topbar-user">
              <div className="cand-avatar" style={{ width: 34, height: 34, fontSize: "0.8rem" }}>
                {getInitials(name)}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.87rem" }}>{name}</div>
                <div className="user-role">Employer</div>
              </div>
            </div>
          )}
          <Link to="/admin/post-job" className="btn-post">
            <i className="fa-solid fa-plus" /> Post a Job
          </Link>
          {user && (
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: 8, padding: "6px 12px", fontSize: "0.82rem", cursor: "pointer", fontWeight: 600, color: "#64748b" }}
            >
              {loggingOut ? "..." : "Log out"}
            </button>
          )}
        </div>
      </header>

      <div className="admin-body">
        {children}
      </div>
    </div>
  );
}
