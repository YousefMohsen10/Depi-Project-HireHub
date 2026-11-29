const AUTH_KEY = "hirehub_authenticated_user";

export function getAuthenticatedUser() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
  } catch {
    return null;
  }
}

export function setAuthenticatedUser(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("hirehub-auth-change"));
}

export function clearAuthenticatedUser() {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem("hirehub_user_id");
  window.dispatchEvent(new Event("hirehub-auth-change"));
}
