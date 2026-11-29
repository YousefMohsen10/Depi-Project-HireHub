export function initials(name = "") {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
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
