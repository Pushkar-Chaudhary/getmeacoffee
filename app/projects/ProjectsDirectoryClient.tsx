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
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756353]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creative or open-source projects..."
            aria-label="Search projects"
            className="w-full rounded-lg border border-[#D9C9B1] bg-[#FFF8EC] py-2.5 pl-10 pr-4 text-sm text-[#29231F] placeholder:text-[#756353] focus:border-[#75452B] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#75452B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#38251D] disabled:opacity-60"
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
                  ? "border-[#75452B] bg-[#75452B] text-white"
                  : "border-[#D9C9B1] bg-[#FFF8EC] text-[#756353] hover:border-[#B86F48] hover:text-[#29231F]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {projects.length === 0 ? (
        <div className="mt-10 rounded-md border border-[#D9C9B1] bg-[#FFF8EC] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#29231F]">
            No published projects found
          </p>
          <p className="mt-2 text-sm text-[#756353]">
            Try a different category, or launch a goal-based project from your
            creator dashboard.
          </p>
          <Link
            href="/dashboard/projects"
            className="mt-5 inline-block rounded-lg bg-[#75452B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#38251D]"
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
                className="group flex flex-col justify-between rounded-md border border-[#D9C9B1] bg-[#FFF8EC] p-5 transition-colors hover:border-[#B86F48]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-[#D9C9B1] bg-[#F3E8D3] px-2.5 py-0.5 text-[11px] font-medium text-[#75452B]">
                      {proj.category}
                    </span>
                    {proj.deadline && (
                      <span className="text-[11px] text-[#756353]">
                        Ends {formatDateNp(proj.deadline)}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display mt-3 text-lg font-semibold text-[#29231F] group-hover:text-[#75452B]">
                    {proj.title}
                  </h2>

                  {proj.summary && (
                    <p className="mt-2 line-clamp-2 text-sm text-[#756353]">
                      {proj.summary}
                    </p>
                  )}
                </div>

                <div className="mt-5">
                  <div className="h-2 overflow-hidden rounded-full bg-[#F3E8D3]">
                    <div
                      className="h-full rounded-full bg-[#75452B]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#29231F]">
                      {formatNpr(proj.raisedAmountNpr)}
                    </span>
                    <span className="text-[#756353]">
                      of {formatNpr(proj.goalAmountNpr)} ({pct}%)
                    </span>
                  </div>

                  {proj.creator && (
                    <div className="mt-4 flex items-center gap-2 border-t border-[#D9C9B1] pt-3">
                      <Image
                        src={proj.creator.avatarUrl || "/chiya-cup.svg"}
                        alt={proj.creator.displayName}
                        width={24}
                        height={24}
                        unoptimized
                        className="h-6 w-6 rounded-full border border-[#D9C9B1] object-cover"
                      />
                      <span className="text-xs text-[#756353]">
                        by{" "}
                        <span className="font-medium text-[#29231F]">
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
