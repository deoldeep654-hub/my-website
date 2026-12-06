export interface CategoryInfo {
  name: "Political Issues" | "Social Issues" | "Election Issues" | "Public Issues";
  slug: "political-issues" | "social-issues" | "election-issues" | "public-issues";
  description: string;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    name: "Political Issues",
    slug: "political-issues",
    description:
      "In-depth reporting on parliamentary debates, constitutional governance, executive policy, and diplomatic shifts.",
  },
  {
    name: "Social Issues",
    slug: "social-issues",
    description:
      "Fearless journalism covering civil rights, labor movements, education, healthcare equity, and social justice.",
  },
  {
    name: "Election Issues",
    slug: "election-issues",
    description:
      "Ground-level coverage of electoral reforms, campaign finance, voter turnout, polling trends, and constituency battles.",
  },
  {
    name: "Public Issues",
    slug: "public-issues",
    description:
      "Accountability journalism on civic infrastructure, municipal governance, public utilities, and citizen grievances.",
  },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryByName(name: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
