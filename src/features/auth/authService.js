import { getSupabase } from "./supabase";
import { api } from "../../services/hirehubApi";
import { clearAuthenticatedUser } from "../../services/session";

export async function registerUser(email, password, fullName, role, companyName = "") {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanCompany = role === "employer" ? companyName.trim() : "";

  const { data, error } = await getSupabase().auth.signUp({
    email: normalizedEmail,
    password,
    options: { data: { full_name: fullName.trim(), role, company_name: cleanCompany } },
  });
  if (error) throw error;

  let profile = null;
  if (data.user) {
    let companyId = null;
    if (role === "employer" && cleanCompany) {
      const company = await api.ensureCompany(cleanCompany);
      companyId = company?.id || null;
    }

    profile = await api.createUser({
      supabaseId: data.user.id,
      role,
      fullName: fullName.trim(),
      email: normalizedEmail,
      companyName: cleanCompany,
      companyId,
      phone: "",
      location: "",
      headline: "",
      avatar: null,
      about: "",
      skills: [],
      experience: [],
      education: [],
      links: {},
      resume: null,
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
  const metaRole = data.user?.user_metadata?.role || "candidate";
  const metaCompany = data.user?.user_metadata?.company_name || "";

  if (!profile && data.user) {
    let companyId = null;
    if (metaRole === "employer" && metaCompany) {
      const company = await api.ensureCompany(metaCompany);
      companyId = company?.id || null;
    }
    profile = await api.createUser({
      supabaseId: data.user.id,
      role: metaRole,
      fullName: data.user.user_metadata?.full_name || normalizedEmail.split("@")[0],
      email: normalizedEmail,
      companyName: metaRole === "employer" ? metaCompany : "",
      companyId,
      phone: "",
      location: "",
      headline: "",
      avatar: null,
      about: "",
      skills: [],
      experience: [],
      education: [],
      links: {},
      resume: null,
    });
  }

  if (profile) {
    localStorage.setItem("hirehub_user_id", String(profile.id));
    if (profile.role === "employer" && profile.companyName && !profile.companyId) {
      const company = await api.ensureCompany(profile.companyName);
      if (company) {
        profile = await api.updateUser({ companyId: company.id });
      }
    }
  }

  return { ...data, profile };
}

export async function logout() {
  try {
    await getSupabase().auth.signOut();
  } finally {
    clearAuthenticatedUser();
  }
}
