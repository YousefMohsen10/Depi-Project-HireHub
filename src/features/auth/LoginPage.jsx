import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login, logout } from "./authService";
import { setAuthenticatedUser } from "../../services/session";
import brandWhite from "../../assets/Brand_mark_white.svg";
import "./Auth.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState("candidate");
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await login(email, password);

      const userRole = data.profile?.role || data.user.user_metadata.role;

      if (userRole !== role) {
        await logout();
        setError("You selected the wrong account type.");
        return;
      }
      setAuthenticatedUser({
        id: data.profile?.id,
        name: data.profile?.fullName || data.user.user_metadata?.full_name || email,
        email,
        role: userRole,
        companyName: data.profile?.companyName || data.user.user_metadata?.company_name || "",
        companyId: data.profile?.companyId || null,
      });
      const returnTo = location.state?.from;
      navigate(returnTo
        ? `${returnTo.pathname}${returnTo.search || ""}${returnTo.hash || ""}`
        : userRole === "employer" ? "/admin/dashboard" : "/profile");

    } catch (error) {
      setError(error.message === "Invalid login credentials"
        ? "Supabase didn't accept this email and password for the configured project. Check that the account belongs to this project and restart the dev server if you recently changed .env."
        : error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper d-flex">
      <div className="auth-left d-none d-md-flex flex-column justify-content-between p-4 p-lg-5">
        <div className="auth-logo d-flex align-items-center gap-2">
          <img src={brandWhite} alt="HireHub" height={36} />
          <span className="fw-bold fs-4 text-white">HireHub</span>
        </div>

        <div className="auth-hero my-auto">
          <h1 className="display-5 fw-bold text-white mb-3">
            Your next career<br />starts here
          </h1>
          <p className="text-white-50 mb-0" style={{ maxWidth: 320 }}>
            Discover great opportunities, connect with top companies, and build
            the career you want.
          </p>
        </div>

        <div className="auth-stats d-flex gap-5 pt-4">
          <div>
            <div className="text-white fw-bold fs-4">12,458</div>
            <div className="text-white-50 small">Jobs posted</div>
          </div>
          <div>
            <div className="text-white fw-bold fs-4">3,240</div>
            <div className="text-white-50 small">Companies</div>
          </div>
          <div>
            <div className="text-white fw-bold fs-4">18,760</div>
            <div className="text-white-50 small">Candidates hired</div>
          </div>
        </div>
      </div>

      <div className="auth-right flex-grow-1 d-flex flex-column p-4 p-lg-5">
        <div className="text-end mb-4">
          <Link to="/" className="text-muted text-decoration-none small">
            ← Back to HireHub
          </Link>
        </div>

        <div className="auth-form-wrap mx-auto w-100">
          <h2 className="fw-bold mb-1" style={{ color: "#0d3b30" }}>Welcome back</h2>
          <p className="text-muted mb-4">Log in to find your next opportunity.</p>

          <div className="btn-group w-100 mb-4" role="group">
            <button
              type="button"
              className={`btn btn-role ${role === "candidate" ? "active" : ""}`}
              onClick={() => setRole("candidate")}
            >
              <i className="fa-regular fa-user me-2"></i>Job Seeker
            </button>
            <button
              type="button"
              className={`btn btn-role ${role === "employer" ? "active" : ""}`}
              onClick={() => setRole("employer")}
            >
              <i className="fa-regular fa-building me-2"></i>Employer
            </button>
          </div>

          <div className="d-flex mb-4 auth-tabs">
            <Link to="/login" className="auth-tab flex-fill active">Login</Link>
            <Link to="/signup" state={location.state} className="auth-tab flex-fill">Sign Up</Link>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold small">Email address</label>
              <input
                type="email"
                className="form-control auth-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-2">
              <label className="form-label fw-semibold small">Password</label>
              <div className="position-relative">
                <input
                  type={showPass ? "text" : "password"}
                  className="form-control auth-input pe-5"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-link position-absolute top-50 end-0 translate-middle-y pe-3 text-muted"
                  onClick={() => setShowPass(!showPass)}
                >
                  <i className={`fa-regular ${showPass ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="rememberMe" />
                <label className="form-check-label small" htmlFor="rememberMe">
                  Remember me
                </label>
              </div>
              <Link to="/contact" className="small text-decoration-none" style={{ color: "#1a7a5e" }}>
                Need help signing in?
              </Link>
            </div>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}
            <button type="submit" disabled={loading} className="btn btn-hirehub text-white w-100 mb-3">
              {loading ? "Logging in…" : "Log In"}
            </button>

            <div className="d-flex align-items-center gap-3 mb-3">
              <hr className="flex-grow-1 m-0" />
              <span className="text-muted small">or continue with</span>
              <hr className="flex-grow-1 m-0" />
            </div>

            <p className="text-center text-muted small mb-0">
              Don't have an account?{" "}
              <Link to="/signup" state={location.state} className="fw-semibold text-decoration-none" style={{ color: "#1a7a5e" }}>
                Sign up
              </Link>
            </p>
          </form>
        </div>

        <p className="text-center text-muted small mt-auto pt-4 mb-0">
          © 2026 <strong>HireHub</strong>. All rights reserved.
        </p>
      </div>
    </div>
  );
}
