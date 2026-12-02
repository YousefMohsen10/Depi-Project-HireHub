import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { logout } from "../../features/auth/authService";
import { getAuthenticatedUser } from "../../services/session";
import logo from "../../assets/Brandmark_green.svg";
import "./Navbar.css";

const candidateLinks = [
  { to: "/jobs", label: "Find Jobs" },
  { to: "/companies", label: "Companies" },
  { to: "/saved-jobs", label: "My Hub" },
  { to: "/about", label: "About" },
];

const employerLinks = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/applicants", label: "Applicants" },
  { to: "/jobs", label: "Jobs" },
  { to: "/admin/post-job", label: "Post a Job" },
];

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getAuthenticatedUser());
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const syncUser = () => setUser(getAuthenticatedUser());
    window.addEventListener("hirehub-auth-change", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("hirehub-auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    await logout().catch(() => undefined);
    setLoggingOut(false);
    navigate("/");
  }

  const isEmployer = user?.role === "employer";
  const links = isEmployer ? employerLinks : candidateLinks;

  return (
    <nav className="navbar navbar-expand-lg bg-body-tertiary sticky-top">
      <div className="container py-2">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img src={logo} alt="" className="mx-2" />
          <span className="fs-4 fw-bold">HireHub</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto">
            {links.map((l) => (
              <li className="nav-item mx-2 fw-bold" key={l.to}>
                <NavLink className="nav-link" to={l.to}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 mt-3 mt-lg-0">
            {user ? (
              <>
                <Link
                  to={isEmployer ? "/admin/dashboard" : "/profile"}
                  className="fw-semibold text-decoration-none text-dark px-lg-2"
                >
                  <i className="fa-regular fa-circle-user main-color me-2" />
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="btn btn-md log-out rounded-3 fw-bold"
                >
                  {loggingOut ? "Logging out..." : "Log out"}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-md main-color rounded-3 border border-2 fw-bold login">
                  <i className="fa-solid fa-arrow-right-to-bracket"></i> Login
                </Link>
                <Link to="/signup" className="btn btn-md bg-main-color text-white rounded-3 fw-bold sign">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
