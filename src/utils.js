import { companyLogos } from "./companyLogos";

export function initials(name = "") {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?"
  );
}

const CATEGORY_ALIASES = {
  technology: "tech",
  tech: "tech",
  "customer service": "support",
  "customer support": "support",
  support: "support",
};

export function normalizeCategory(value = "") {
  const normalized = String(value).trim().toLowerCase();
  return CATEGORY_ALIASES[normalized] || normalized;
}

export function isActiveJob(job) {
  return Boolean(job) && !job.draft && job.status !== "draft" && job.status !== "closed";
}

export function getJobWorkMode(job) {
  return job?.workMode || job?.workplace || "On-site";
}

export function getCompanyLogo(name, fallbackLogo = null) {
  return companyLogos[name] || fallbackLogo || null;
}

export function formatSalary(job, emptyLabel = "Salary not listed") {
  if (!job) return emptyLabel;
  if (typeof job.salary === "string" && job.salary.trim()) return job.salary;

  const min = job.salaryMin;
  const max = job.salaryMax;
  if (min == null && max == null) return emptyLabel;

  const symbol = job.currency === "EGP" ? "EGP " : "$";
  const period = job.salaryPeriod ? ` / ${job.salaryPeriod}` : "";

  if (min == null) return `Up to ${symbol}${Number(max).toLocaleString()}${period}`;
  if (max == null) return `From ${symbol}${Number(min).toLocaleString()}${period}`;
  return `${symbol}${Number(min).toLocaleString()} – ${symbol}${Number(max).toLocaleString()}${period}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function timeAgo(dateStr, nowMs) {
  if (!dateStr) return "";
  const ts = new Date(dateStr).getTime();
  if (Number.isNaN(ts)) return "";
  const diffMs = Math.max(0, nowMs - ts);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.floor(diffMs / 3600000);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(diffMs / 86400000);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function getStatusMeta(status = "") {
  const s = String(status).trim().toLowerCase();
  if (s === "applied" || s === "new") return { badge: "applied", tab: "Applied" };
  if (s === "in review") return { badge: "review", tab: "In Review" };
  if (s === "shortlisted") return { badge: "shortlist", tab: "In Review" };
  if (s === "interview") return { badge: "interview", tab: "Interviews" };
  if (s === "hired") return { badge: "hired", tab: "Closed" };
  if (s === "not selected" || s === "rejected") return { badge: "rejected", tab: "Closed" };
  if (s === "withdrawn") return { badge: "withdrawn", tab: "Closed" };
  return { badge: "applied", tab: "Applied" };
}

export function matchesEmployerJob(job, user) {
  if (!job || !user) return false;
  if (job.postedById != null && user.id != null && String(job.postedById) === String(user.id)) return true;
  if (job.companyId != null && user.companyId != null && String(job.companyId) === String(user.companyId)) return true;
  if (
    job.company &&
    user.companyName &&
    String(job.company).trim().toLowerCase() === String(user.companyName).trim().toLowerCase()
  ) {
    return true;
  }
  return false;
}
