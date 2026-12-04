# HireHub

HireHub is a modern job board and recruitment platform built with **React** and **Vite** as part of the **DEPI** program. It connects job seekers with hiring companies through an intuitive discovery experience, a dedicated candidate hub, and an employer recruitment portal.

---

## Features

### Public & Discovery
- **Home Page (`/`)**: Hero search section, platform stats, job categories, featured jobs, top companies, how-it-works overview, and employer call-to-action.
- **Job Listings (`/jobs`)**: Browse active job openings and filter by keyword, category, location, and company.
- **Job Details (`/jobs/:id`)**: View full role descriptions, salary details, work mode, and company info, bookmark jobs, or submit an application directly via the apply modal.
- **Companies Directory (`/companies` & `/companies/:id`)**: Explore hiring companies, active job counts, company details, and workplace perks.

### Authentication (`/login`, `/signup`)
- Role-based sign-up and sign-in (`candidate` or `employer`) powered by **Supabase Auth**, automatically synced with user and company profiles in the local API.

### Candidate Hub *(Authenticated Users)*
- **Saved Jobs (`/saved-jobs`)**: Bookmark and manage roles of interest.
- **My Applications (`/my-applications`)**: Track submitted applications with status tabs, search, filters, sorting, and detail views.
- **Edit Profile (`/profile`)**: Manage personal information, headline, skills, work experience, education, social links, profile photo, and PDF/DOCX resume uploads.

### Employer Portal *(Employer Role)*
- **Dashboard (`/admin/dashboard`)**: Overview of total postings, active jobs, applicant counts, and recent hiring activity.
- **Post a Job (`/admin/post-job`)**: Publish new job openings with category, salary range, vacancy count, work mode, employment type, required skills, experience, and education level.
- **Applicants (`/admin/applicants`)**: Search and filter candidates across job listings and update application statuses (`Applied`, `In Review`, `Shortlisted`, `Interview`, `Hired`, `Not selected`, `Withdrawn`).

---

## Tech Stack

- **Frontend**: React 19, React Router (`react-router-dom`), Vite
- **Styling & Icons**: Bootstrap 5, Font Awesome 7, custom CSS
- **Authentication**: Supabase (`@supabase/supabase-js`)
- **Mock REST API**: `json-server` (`db/db.json`)
- **Linting**: ESLint

---

## Project Structure

```text
Depi-Project-HireHub/
├── db/
│   └── db.json                  # Mock database (jobs, companies, users, applications, savedJobs, categories, stats)
├── public/                      # Static public assets
├── src/
│   ├── assets/                  # Brand marks and company logos
│   ├── components/
│   │   └── layout/              # Navbar, Footer, Layout, RequireAuth, RequireEmployer
│   ├── features/
│   │   ├── admin/               # Employer portal (AdminDashboard, PostJob, Applicants, AdminLayout)
│   │   ├── auth/                # LoginPage, SignUpPage, authService, Supabase client
│   │   ├── candidate/           # Candidate hub (SavedJobs, MyApplications, EditProfile, CandidateLayout)
│   │   ├── companies/           # Companies directory and CompanyDetails
│   │   ├── content/             # ComingSoon placeholder page
│   │   ├── home/                # Home page and landing sections
│   │   └── jobs/                # Jobs listing, JobCard, JobDetails, ApplyModal, useSavedJobs
│   ├── hooks/                   # Custom hooks (useFetch)
│   ├── services/                # API client (hirehubApi.js), HTTP helper, session management
│   ├── App.jsx                  # Application routes
│   ├── companyLogos.js          # Company logo mapping
│   ├── main.jsx                 # App entry point
│   └── utils.js                 # Formatting and filtering utilities
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended) and `npm`

### 1. Clone the Repository
```bash
git clone https://github.com/YousefMohsen10/Depi-Project-HireHub.git
cd Depi-Project-HireHub
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the project root with your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
# Optional: override the json-server base URL (defaults to http://localhost:3001)
VITE_API_URL=http://localhost:3001
```

### 4. Run the Application
The app uses `json-server` alongside the Vite dev server, so run both in separate terminals:

**Terminal 1 — Start the mock API server (`http://localhost:3001`):**
```bash
npm run server
```

**Terminal 2 — Start the Vite development server:**
```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

---

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run server` | Start `json-server` watching `db/db.json` on port `3001` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the codebase |
