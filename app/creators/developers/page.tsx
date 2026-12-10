import type { Metadata } from "next";
import CategoryCreatorsView from "@/component/CategoryCreatorsView";

export const metadata: Metadata = {
  title: "Support Nepali Developers",
  description:
    "Discover and buy a coffee for Nepali software developers, open-source maintainers, and indie hackers in NPR.",
  alternates: { canonical: "/creators/developers" },
};

export default function DevelopersDirectoryPage() {
  return (
    <CategoryCreatorsView
      eyebrow="Developers in Nepal"
      title="Nepali developers & builders"
      description="Support independent engineers, open-source maintainers, and tool builders across Nepal."
      category="Developers"
    />
  );
}
