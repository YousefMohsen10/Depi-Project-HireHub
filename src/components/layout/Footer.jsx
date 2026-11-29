import { Link } from "react-router-dom";
import logo from "../../assets/Brandmark_green.svg";
import "./Footer.css";

function Footer() {
  return (
    <footer className="mt-5 p-4 footer-bg">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-md-6">
            <Link to="/" className="d-flex text-decoration-none align-items-center">
              <img src={logo} alt="" className="white-svg" />
              <span className="mx-2 fs-4 fw-bold text-white">HireHub</span>
            </Link>
          </div>
          <div className="col-lg-3 col-md-6"><h2 className="h6 text-white">For Job Seekers</h2><ul className="list-unstyled"><li className="my-3"><Link to="/jobs" className="text-decoration-none text-footer">Find Jobs</Link></li><li className="my-3"><Link to="/companies" className="text-decoration-none text-footer">Companies</Link></li><li className="my-3"><Link to="/career-advice" className="text-decoration-none text-footer">Career Advice</Link></li></ul></div>
          <div className="col-lg-3 col-md-6"><h2 className="h6 text-white">For Employers</h2><ul className="list-unstyled"><li className="my-3"><Link to="/admin/post-job" className="text-decoration-none text-footer">Post a Job</Link></li><li className="my-3"><Link to="/pricing" className="text-decoration-none text-footer">Talent Solutions & Pricing</Link></li></ul></div>
          <div className="col-lg-3 col-md-6"><h2 className="h6 text-white">HireHub</h2><ul className="list-unstyled"><li className="my-3"><Link to="/about" className="text-decoration-none text-footer">About Us</Link></li><li className="my-3"><Link to="/contact" className="text-decoration-none text-footer">Contact</Link></li></ul></div>
        </div>
        <hr className="text-footer w-100" />
        <p className="fw-semibold text-footer text-center mt-4 mb-0">&copy; {new Date().getFullYear()} HireHub. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
