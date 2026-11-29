import { Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./features/home/Home";
import ComingSoon from "./features/content/ComingSoon";
import SavedJobs from "./features/candidate/SavedJobs.jsx";
import MyApplications from "./features/candidate/MyApplications.jsx";
import EditProfile from "./features/candidate/EditProfile.jsx";
import Jobs from "./features/jobs/Jobs";
import JobDetails from "./features/jobs/JobDetails";
import Companies from "./features/companies/Companies";
import CompanyDetails from "./features/companies/CompanyDetails";
import LoginPage from "./features/auth/LoginPage";
import SignUpPage from "./features/auth/SignUpPage";
import RequireAuth from "./components/layout/RequireAuth";
import RequireEmployer from "./components/layout/RequireEmployer";
import AdminDashboard from "./features/admin/AdminDashboard";
import PostJob from "./features/admin/PostJob";
import Applicants from "./features/admin/Applicants";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetails />} />
        <Route path="companies" element={<Companies />} />
        <Route path="companies/:id" element={<CompanyDetails />} />
        <Route path="about" element={<ComingSoon />} />
        <Route path="career-advice" element={<ComingSoon />} />
        <Route path="pricing" element={<ComingSoon />} />
        <Route path="contact" element={<ComingSoon />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      {/* Candidate-only routes */}
      <Route element={<RequireAuth />}>
        <Route path="saved-jobs" element={<SavedJobs />} />
        <Route path="my-applications" element={<MyApplications />} />
        <Route path="profile" element={<EditProfile />} />
      </Route>

      {/* Employer / Admin routes */}
      <Route element={<RequireEmployer />}>
        <Route path="admin/dashboard" element={<AdminDashboard />} />
        <Route path="admin/post-job" element={<PostJob />} />
        <Route path="admin/applicants" element={<Applicants />} />
      </Route>

      <Route path="login" element={<LoginPage />} />
      <Route path="signup" element={<SignUpPage />} />
    </Routes>
  );
}

export default App;
