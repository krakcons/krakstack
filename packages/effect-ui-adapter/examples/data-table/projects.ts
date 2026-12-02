import type { DataTableRow } from "../components/data-table/index.ts";

export const projectMembers = [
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
].map((label) => ({ id: label.toLowerCase(), label }));

const projects = [
  [
    "ks-101",
    "Signup funnel",
    "Capture qualified leads with plan preference and attribution metadata.",
    "In Progress",
    "Ada",
    "Growth",
    86,
    "2026-04-21",
  ],
  [
    "ks-102",
    "Asset registry",
    "Track generated UI assets, ownership, and release readiness.",
    "Review",
    "Grace",
    "Platform",
    91,
    "2026-04-19",
  ],
  [
    "ks-103",
    "Billing dashboard",
    "Expose invoice state, payment health, and renewal risk to operators.",
    "Backlog",
    "Linus",
    "Product",
    73,
    "2026-04-14",
  ],
  [
    "ks-104",
    "Localization review",
    "Review generated copy for English and French component docs.",
    "Shipped",
    "Hedy",
    "Product",
    95,
    "2026-04-09",
  ],
  [
    "ks-105",
    "Export pipeline",
    "Download filtered table state as CSV for handoff workflows.",
    "In Progress",
    "Grace",
    "Platform",
    82,
    "2026-04-08",
  ],
  [
    "ks-106",
    "Documentation IA",
    "Organize component pages around examples, API notes, and registry usage.",
    "Review",
    "Ada",
    "Product",
    88,
    "2026-04-03",
  ],
  [
    "ks-107",
    "Lifecycle emails",
    "Send high-signal lifecycle emails based on onboarding milestones.",
    "Backlog",
    "Hedy",
    "Growth",
    69,
    "2026-03-28",
  ],
  [
    "ks-108",
    "Release notes",
    "Publish concise release notes from merged component changes.",
    "Shipped",
    "Linus",
    "Platform",
    79,
    "2026-03-24",
  ],
] as const;

export const projectRows: readonly DataTableRow[] = projects.map(
  ([id, name, summary, status, owner, category, score, updated]) => ({
    id,
    cells: {
      name,
      summary,
      ownerProfile: owner,
      status,
      owner,
      category,
      score,
      shipped: status === "Shipped",
      updated,
      updatedAt: `${updated}T14:30:00Z`,
    },
    reference: {
      description: `${owner.toLowerCase()}@example.com`,
      ...(owner === "Hedy" ? {} : { image: "/demo-member.svg" }),
    },
    members: projectMembers
      .slice(
        0,
        category === "Growth"
          ? projectMembers.length
          : category === "Product"
            ? 3
            : 1,
      )
      .map(({ id }) => id),
    hiddenActions: status === "Shipped" ? ["archive"] : [],
  }),
);
