import type { Metadata } from "next";
import CategoryCreatorsView from "@/component/CategoryCreatorsView";

export const metadata: Metadata = {
  title: "Support Nepali Designers",
  description:
    "Discover and support UI/UX designers, illustrators, and typographers from Nepal in NPR.",
  alternates: { canonical: "/creators/designers" },
};

export default function DesignersDirectoryPage() {
  return (
    <CategoryCreatorsView
      eyebrow="Designers in Nepal"
      title="Nepali designers & visual thinkers"
      description="Support independent product designers, brand studios, and illustrators in Nepal."
      category="Designers"
    />
  );
}
