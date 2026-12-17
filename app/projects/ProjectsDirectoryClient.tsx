"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatDateNp, formatNpr } from "@/lib/format";

export interface PublicProjectItem {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  coverImage: string;
  category: string;
  goalAmountNpr: number;
  raisedAmountNpr: number;
  deadline: string | null;
  creator: {
    username: string;
    displayName: string;
    avatarUrl: string;
  } | null;
}

export default function ProjectsDirectoryClient({
  initialProjects,
  categories,
  initialCategory = "All",
}: {
  initialProjects: PublicProjectItem[];
  categories: readonly string[];
  initialCategory?: string;
}) {
  const [projects, setProjects] = useState<PublicProjectItem[]>(initialProjects);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(false);

  async function runFilter(nextQ: string, nextCategory: string) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextCategory && nextCategory !== "All") params.set("category", nextCategory);
      const res = await fetch(`/api/projects?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runFilter(query, category);
        }}
        className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68665E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creative or open-source projects..."
            aria-label="Search projects"
            className="w-full rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#292824] placeholder:text-[#68665E] focus:border-[#292824] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#292824] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292824] disabled:opacity-60"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {["All", ...categories].map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                runFilter(query, cat);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[#292824] bg-[#292824] text-white"
                  : "border-[#EAE6DE] bg-[#FFFFFF] text-[#68665E] hover:border-[#A54A35] hover:text-[#292824]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {projects.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#292824]">
            No published projects found
          </p>
          <p className="mt-2 text-sm text-[#68665E]">
            Try a different category, or launch a goal-based project from your
            creator dashboard.
          </p>
          <Link
            href="/dashboard/projects"
            className="mt-5 inline-block rounded-lg bg-[#292824] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292824]"
          >
            Launch a project
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((proj) => {
            const pct = Math.min(
              100,
              Math.round((proj.raisedAmountNpr / Math.max(1, proj.goalAmountNpr)) * 100)
            );
            return (
              <Link
                key={proj._id}
                href={`/projects/${proj.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-5 transition-colors hover:border-[#A54A35]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-[#EAE6DE] bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] font-medium text-[#292824]">
                      {proj.category}
                    </span>
                    {proj.deadline && (
                      <span className="text-[11px] text-[#68665E]">
                        Ends {formatDateNp(proj.deadline)}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display mt-3 text-lg font-semibold text-[#292824] group-hover:text-[#292824]">
                    {proj.title}
                  </h2>

                  {proj.summary && (
                    <p className="mt-2 line-clamp-2 text-sm text-[#68665E]">
                      {proj.summary}
                    </p>
                  )}
                </div>

                <div className="mt-5">
                  <div className="h-2 overflow-hidden rounded-full bg-[#FBF9F5]">
                    <div
                      className="h-full rounded-full bg-[#292824]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#292824]">
                      {formatNpr(proj.raisedAmountNpr)}
                    </span>
                    <span className="text-[#68665E]">
                      of {formatNpr(proj.goalAmountNpr)} ({pct}%)
                    </span>
                  </div>

                  {proj.creator && (
                    <div className="mt-4 flex items-center gap-2 border-t border-[#EAE6DE] pt-3">
                      <Image
                        src={proj.creator.avatarUrl || "/chiya-cup.svg"}
                        alt={proj.creator.displayName}
                        width={24}
                        height={24}
                        unoptimized
                        className="h-6 w-6 rounded-full border border-[#EAE6DE] object-cover"
                      />
                      <span className="text-xs text-[#68665E]">
                        by{" "}
                        <span className="font-medium text-[#292824]">
                          {proj.creator.displayName}
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
