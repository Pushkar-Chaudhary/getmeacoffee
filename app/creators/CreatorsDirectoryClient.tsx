"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatNpr } from "@/lib/format";

export interface PublicCreatorItem {
  username: string;
  displayName: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  category: string;
  availabilityStatus: "accepting" | "busy" | "paused";
  suggestedAmounts: number[];
}

export default function CreatorsDirectoryClient({
  initialCreators,
  categories,
  initialCategory = "All",
}: {
  initialCreators: PublicCreatorItem[];
  categories: readonly string[];
  initialCategory?: string;
}) {
  const [creators, setCreators] = useState<PublicCreatorItem[]>(initialCreators);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(false);

  async function runFilter(nextQuery: string, nextCategory: string) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (nextQuery.trim()) params.set("q", nextQuery.trim());
      if (nextCategory && nextCategory !== "All") params.set("category", nextCategory);
      const res = await fetch(`/api/creators?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCreators(data.creators ?? []);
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
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81766E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creators by name, handle, or focus..."
            aria-label="Search creators"
            className="w-full rounded-lg border border-[#EAE4DC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#29231F] placeholder:text-[#81766E] focus:border-[#5B3828] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#5B3828] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#492C1E] disabled:opacity-60"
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
                  ? "border-[#5B3828] bg-[#5B3828] text-white"
                  : "border-[#EAE4DC] bg-white text-[#81766E] hover:border-[#A87958] hover:text-[#29231F]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {creators.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[#EAE4DC] bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#29231F]">
            No public creator pages found
          </p>
          <p className="mt-2 text-sm text-[#81766E]">
            Try clearing your search filter, or be one of the first creators to
            publish a page.
          </p>
          <Link
            href="/signup"
            className="mt-5 inline-block rounded-lg bg-[#5B3828] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#492C1E]"
          >
            Start your creator page
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {creators.map((creator) => {
            const minAmount = creator.suggestedAmounts?.[0] ?? 50;
            return (
              <Link
                key={creator.username}
                href={`/creator/${creator.username}`}
                className="group flex flex-col justify-between rounded-xl border border-[#EAE4DC] bg-white p-6 transition-colors hover:border-[#A87958]"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <Image
                      src={creator.avatarUrl || "/coffee-still.png"}
                      alt={creator.displayName}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-12 w-12 shrink-0 rounded-full border border-[#EAE4DC] bg-[#FAF8F4] object-cover"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display truncate text-lg font-semibold text-[#29231F] group-hover:text-[#5B3828]">
                        {creator.displayName}
                      </h2>
                      <p className="truncate text-xs text-[#81766E]">
                        @{creator.username} · {creator.category}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#81766E]">
                    {creator.headline ||
                      creator.bio ||
                      "Independent creator on Get Me a Coffee — Nepal."}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EAE4DC] pt-4 text-xs">
                  <span className="font-medium text-[#5B3828]">
                    Coffee from {formatNpr(minAmount)}
                  </span>
                  <span className="text-[#81766E]">
                    {creator.availabilityStatus === "paused"
                      ? "Paused"
                      : "Support"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
