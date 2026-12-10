import type { Metadata } from "next";
import CategoryCreatorsView from "@/component/CategoryCreatorsView";

export const metadata: Metadata = {
  title: "Support Nepali Writers & Educators",
  description:
    "Discover and support independent Nepali writers, journalists, newsletter authors, and essayists in NPR.",
  alternates: { canonical: "/creators/writers" },
};

export default function WritersDirectoryPage() {
  return (
    <CategoryCreatorsView
      eyebrow="Writers in Nepal"
      title="Nepali writers & independent publishers"
      description="Support essayists, technical writers, newsletter authors, and storytellers in Nepal."
      category="Writers"
    />
  );
}
