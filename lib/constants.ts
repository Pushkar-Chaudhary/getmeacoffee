export const CREATOR_CATEGORIES = [
  "Developers",
  "Designers",
  "Artists",
  "Writers",
  "Open-source maintainers",
  "Indie hackers",
  "Content creators",
  "Students",
  "Other",
] as const;

export type CreatorCategory = (typeof CREATOR_CATEGORIES)[number];

export const PROJECT_CATEGORIES = [
  "Open-Source",
  "Developer Tools",
  "Design",
  "Writing",
  "Education",
  "Art & Culture",
  "Community",
  "Student Project",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
