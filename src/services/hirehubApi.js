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
  getCompanies: () => getJSON("/companies"),
  getCompany: (id) => getJSON(`/companies/${id}`),

  getSavedJobs: getSavedJobsForCurrentUser,
  saveJob: (jobId) => sendJSON("/savedJobs", "POST", {
    userId: requireUserId(), jobId, savedAt: new Date().toISOString(),
  }),
  removeSavedJob: (id) => {
    requireUserId();
    return sendJSON(`/savedJobs/${id}`, "DELETE");
  },

  getApplications: () => getJSON(`/applications?userId=${requireUserId()}`),
  addApplication: (data) => sendJSON("/applications", "POST", {
    ...data, userId: requireUserId(),
  }),
  updateApplication: (id, data) => {
    requireUserId();
    return sendJSON(`/applications/${id}`, "PATCH", data);
  },
};
