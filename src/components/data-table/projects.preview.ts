import type { DataTableListOption } from "./react";
import type { DataTableBadgeOption } from "./schema";
import * as m from "@/paraglide/messages";

const categoryLabels = {
  Product: m.data_table_preview_category_product,
  Growth: m.data_table_preview_category_growth,
  Platform: m.data_table_preview_category_platform,
};

export type Project = {
  id: string;
  name: string;
  summary: string;
  status: "Backlog" | "In Progress" | "Review" | "Shipped";
  owner: string;
  categories: readonly (keyof typeof categoryLabels)[];
  score: number;
  updated: string;
  members?: readonly DataTableListOption[];
};

export const projectStatusOptions = [
  { value: "Backlog", variant: "muted" },
  { value: "In Progress", variant: "info" },
  { value: "Review", variant: "outline" },
  { value: "Shipped", variant: "success" },
] as const satisfies readonly DataTableBadgeOption[];

export const projects: Project[] = [
  {
    id: "ks-101",
    name: "Signup funnel",
    summary:
      "Capture qualified leads with plan preference and attribution metadata.",
    status: "In Progress",
    owner: "Ada",
    categories: ["Growth", "Product"],
    score: 86,
    updated: "2026-04-21",
  },
  {
    id: "ks-102",
    name: "Asset registry",
    summary: "Track generated UI assets, ownership, and release readiness.",
    status: "Review",
    owner: "Grace",
    categories: ["Platform"],
    score: 91,
    updated: "2026-04-19",
  },
  {
    id: "ks-103",
    name: "Billing dashboard",
    summary:
      "Expose invoice state, payment health, and renewal risk to operators.",
    status: "Backlog",
    owner: "Linus",
    categories: ["Product"],
    score: 73,
    updated: "2026-04-14",
  },
  {
    id: "ks-104",
    name: "Localization review",
    summary: "Review generated copy for English and French component docs.",
    status: "Shipped",
    owner: "Hedy",
    categories: ["Product", "Platform"],
    score: 95,
    updated: "2026-04-09",
  },
  {
    id: "ks-105",
    name: "Export pipeline",
    summary: "Download filtered table state as CSV for handoff workflows.",
    status: "In Progress",
    owner: "Grace",
    categories: ["Platform", "Growth"],
    score: 82,
    updated: "2026-04-08",
  },
  {
    id: "ks-106",
    name: "Documentation IA",
    summary:
      "Organize component pages around examples, API notes, and registry usage.",
    status: "Review",
    owner: "Ada",
    categories: ["Platform"],
    score: 88,
    updated: "2026-04-03",
  },
  {
    id: "ks-107",
    name: "Lifecycle emails",
    summary:
      "Send high-signal lifecycle emails based on onboarding milestones.",
    status: "Backlog",
    owner: "Hedy",
    categories: ["Growth"],
    score: 69,
    updated: "2026-03-28",
  },
  {
    id: "ks-108",
    name: "Release notes",
    summary: "Publish concise release notes from merged component changes.",
    status: "Shipped",
    owner: "Linus",
    categories: ["Platform", "Product"],
    score: 79,
    updated: "2026-03-24",
  },
];

export const exampleMembers = [
  "Ada",
  "Grace",
  "Hedy",
  "Linus",
  "Alan",
  "Annie",
  "Barbara",
  "Claude",
  "Donald",
  "Dorothy",
  "Edsger",
  "Evelyn",
  "Frances",
  "George",
  "James",
  "Jean",
  "John",
  "Karen",
  "Katherine",
  "Ken",
  "Margaret",
  "Mary",
  "Radia",
  "Sophie",
].map((label) => ({ value: label.toLowerCase(), label }));

export const getProjectCategories = (project: Project) =>
  project.categories.map((value) => ({
    value,
    label: categoryLabels[value](),
  }));

export const getProjectMembers = (project: Project) =>
  project.members ??
  (project.categories[0] === "Growth"
    ? exampleMembers
    : exampleMembers.slice(0, project.categories[0] === "Product" ? 3 : 1));
