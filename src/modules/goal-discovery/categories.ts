export const CATEGORY_IDS = [
  "career",
  "lifestyle",
  "travel",
  "skills",
  "project",
  "other",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  id: CategoryId;
  label: string;
  /** An example of the kind of goal that belongs here, in a user's own voice. */
  example: string;
  /** Sample image shown next to the category. */
  imageId: string;
}

export const CATEGORIES: readonly Category[] = [
  {
    id: "career",
    label: "Career and Business",
    example: "I want to open a small bakery near the sea",
    imageId: "business-1",
  },
  {
    id: "lifestyle",
    label: "Financial and Lifestyle",
    example: "I want to buy a home with room for a long table",
    imageId: "lifestyle-3",
  },
  {
    id: "travel",
    label: "Travel and Adventure",
    example: "I want to walk across the Alps in one summer",
    imageId: "travel-2",
  },
  {
    id: "skills",
    label: "Skills and Education",
    example: "I want to learn the piano well enough to play for friends",
    imageId: "skill-3",
  },
  {
    id: "project",
    label: "Personal Projects",
    example: "I want to finish the novel I started five years ago",
    imageId: "project-1",
  },
  {
    id: "other",
    label: "Other Dreams",
    example: "I want to live somewhere I can see the mountains",
    imageId: "other-2",
  },
];

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!;
}

export function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORY_IDS.includes(value as CategoryId);
}
