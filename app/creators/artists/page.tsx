import type { Metadata } from "next";
import CategoryCreatorsView from "@/component/CategoryCreatorsView";

export const metadata: Metadata = {
  title: "Support Independent Artists in Nepal",
  description:
    "Discover and support Nepali painters, digital artists, musicians, and visual creators in NPR.",
  alternates: { canonical: "/creators/artists" },
};

export default function ArtistsDirectoryPage() {
  return (
    <CategoryCreatorsView
      eyebrow="Artists in Nepal"
      title="Independent artists in Nepal"
      description="Support painters, illustrators, musicians, and independent visual artists across Nepal."
      category="Artists"
    />
  );
}
