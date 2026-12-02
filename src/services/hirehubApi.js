import { getJSON, sendJSON } from "./http";
import { getAuthenticatedUser } from "./session";

function requireUserId() {
  const userId = localStorage.getItem("hirehub_user_id");
  if (!userId || !getAuthenticatedUser()) throw new Error("Sign in is required for this action.");
  return userId;
}

function getSavedJobsForCurrentUser() {
  if (!getAuthenticatedUser() || !localStorage.getItem("hirehub_user_id")) {
    return Promise.resolve([]);
  }
  return getJSON(`/savedJobs?userId=${requireUserId()}`);
}

export const api = {
  getUser: () => getJSON(`/users/${requireUserId()}`),
  getUserByEmail: async (email) => {
    const users = await getJSON(`/users?email=${encodeURIComponent(email)}`);
    return users[0] || null;
  },
  createUser: (user) => sendJSON("/users", "POST", user),
  updateUser: (data) => sendJSON(`/users/${requireUserId()}`, "PATCH", data),

  getJobs: () => getJSON("/jobs"),
  getJob: (id) => getJSON(`/jobs/${id}`),
  getJobsByCompany: (companyId) => getJSON(`/jobs?companyId=${encodeURIComponent(companyId)}`),
  createJob: (data) => {
    const userId = requireUserId();
    return sendJSON("/jobs", "POST", {
      ...data,
      postedById: userId,
      postedAt: data.postedAt || new Date().toISOString(),
    });
  },
  updateJob: (id, data) => {
    requireUserId();
    return sendJSON(`/jobs/${id}`, "PATCH", data);
  },

  getCompanies: () => getJSON("/companies"),
  getCompany: (id) => getJSON(`/companies/${id}`),
  ensureCompany: async (companyName) => {
    const cleanName = String(companyName || "").trim();
    if (!cleanName) return null;
    const companies = await getJSON("/companies");
    const existing = companies.find(
      (c) => String(c.name || "").trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) return existing;
    return sendJSON("/companies", "POST", {
      name: cleanName,
      logo: null,
      cover: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600",
      industry: "Technology",
      location: "Cairo, Egypt",
      size: "10-50 employees",
      founded: new Date().getFullYear(),
      website: "",
      tagline: `Explore open roles at ${cleanName}.`,
      about: `${cleanName} is hiring talented professionals on HireHub.`,
      countries: 1,
      openJobs: 0,
      lifeAtCompany: {
        intro: `Life at ${cleanName}.`,
        perks: ["Flexible work", "Learning & development"],
      },
      color: "#0F766E",
    });
  },

  getSavedJobs: getSavedJobsForCurrentUser,
  saveJob: (jobId) =>
    sendJSON("/savedJobs", "POST", {
      userId: requireUserId(),
      jobId,
      savedAt: new Date().toISOString(),
    }),
  removeSavedJob: (id) => {
    requireUserId();
    return sendJSON(`/savedJobs/${id}`, "DELETE");
  },

  getApplications: () => getJSON(`/applications?userId=${requireUserId()}`),
  getAllApplications: () => {
    requireUserId();
    return getJSON("/applications");
  },
  addApplication: (data) =>
    sendJSON("/applications", "POST", {
      ...data,
      userId: requireUserId(),
    }),
  updateApplication: (id, data) => {
    requireUserId();
    return sendJSON(`/applications/${id}`, "PATCH", data);
  },
};
