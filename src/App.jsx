import { Route, Routes, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SavedJobs from "./pages/SavedJobs.jsx";
import MyApplications from "./pages/MyApplications.jsx";
import EditProfile from "./pages/EditeProfile.jsx";
import Jobs from "./pages/Jobs/Jobs";
import JobDetails from "./pages/JobDetails/JobDetails";
import Companies from "./pages/Companies";
import CompanyDetails from "./pages/CompanyDetails";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/saved-jobs" element={<SavedJobs />} />
        <Route path="/my-applications" element={<MyApplications />} />
        <Route path="/profile" element={<EditProfile />} />
      </Routes>
      <Footer />
    </>
        <Route path="/" element={<Navigate to="/companies" replace />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/companies/:id" element={<CompanyDetails />} />
      </Routes>
      <Footer />
    </>
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";

function App() {
  return (
    <Routes>
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/jobs/:id" element={<JobDetails />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />

      <Route
        path="*"
        element={
          <>
            <Navbar />
            <Routes>
            </Routes>
            <Footer />
          </>
        }
      />
    </Routes>
  );
}

export default App;
