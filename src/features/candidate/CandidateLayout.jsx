import { Link, NavLink } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import { getAuthenticatedUser } from "../../services/session";
import { initials } from "../../utils";
import "./candidatePortal.css";

function CandidateLayout({ user, children }) {
  const name = user?.fullName || getAuthenticatedUser()?.name || "My account";

  return (
    <>
      <Navbar />
      <div className="shell">
        <aside className="sidebar">
          <Link to="/" className="text-decoration-none fw-bold main-color mb-3 d-block px-2">HireHub</Link>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 8px 18px", borderBottom: "1px solid #f1f5f9", marginBottom: 12 }}>
            <div className="avatar">
              {user?.avatar ? <img src={user.avatar} alt={name} /> : initials(name)}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{name}</div>
              <div style={{ fontSize: "0.76rem", color: "#64748b" }}>Candidate</div>
            </div>
          </div>

          <NavLink to="/my-applications" className={({ isActive }) => (isActive ? "active" : "")}>
            <i className="fa-regular fa-file-lines" /> My Applications
          </NavLink>
          <NavLink to="/saved-jobs" className={({ isActive }) => (isActive ? "active" : "")}>
            <i className="fa-regular fa-bookmark" /> Saved Jobs
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
            <i className="fa-regular fa-user" /> Profile
          </NavLink>
          <NavLink to="/jobs" className={({ isActive }) => (isActive ? "active" : "")}>
            <i className="fa-solid fa-magnifying-glass" /> Find jobs
          </NavLink>
        </aside>

        <main className="main">{children}</main>

        <nav className="mob-nav">
          <NavLink to="/my-applications" className={({ isActive }) => (isActive ? "active" : "")}>
            <i className="fa-regular fa-file-lines fa-lg" /><span>Applications</span>
          </NavLink>
          <NavLink to="/saved-jobs" className={({ isActive }) => (isActive ? "active" : "")}>
            <i className="fa-regular fa-bookmark fa-lg" /><span>Saved</span>
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
            <i className="fa-regular fa-user fa-lg" /><span>Profile</span>
          </NavLink>
        </nav>
      </div>
    </>
  );
}

export default CandidateLayout;
