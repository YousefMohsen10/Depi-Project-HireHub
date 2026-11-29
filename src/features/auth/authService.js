import { getSupabase } from "./supabase";
import { api } from "../../services/hirehubApi";
import { clearAuthenticatedUser } from "../../services/session";

export async function registerUser(email, password, fullName, role, companyName = "") {
  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await getSupabase().auth.signUp({
    email: normalizedEmail,
    password,
    options: { data: { full_name: fullName, role, company_name: companyName } },
  });
  if (error) throw error;
  let profile = null;
  if (data.user) {
    profile = await api.createUser({
      supabaseId: data.user.id,
      role,
      fullName,
      email: normalizedEmail,
      companyName: role === "employer" ? companyName : "",
      phone: "", location: "", headline: "", avatar: null, about: "",
      skills: [], experience: [], education: [], links: {}, resume: null,
    });
    localStorage.setItem("hirehub_user_id", String(profile.id));
  }
  return { ...data, profile };
}

export async function login(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await getSupabase().auth.signInWithPassword({ email: normalizedEmail, password });
  if (error) throw error;
  let profile = await api.getUserByEmail(normalizedEmail);
  if (!profile && data.user) {
    profile = await api.createUser({
      supabaseId: data.user.id,
      role: data.user.user_metadata?.role || "candidate",
      fullName: data.user.user_metadata?.full_name || normalizedEmail.split("@")[0],
      email: normalizedEmail,
      companyName: data.user.user_metadata?.company_name || "",
      phone: "", location: "", headline: "", avatar: null, about: "",
      skills: [], experience: [], education: [], links: {}, resume: null,
    });
  }
  if (profile) localStorage.setItem("hirehub_user_id", String(profile.id));
  return { ...data, profile };
}

export async function logout() {
  try {
    await getSupabase().auth.signOut();
  } finally {
    clearAuthenticatedUser();
  }
}
