"use client";

import { AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { formatDateNp, formatNpr } from "@/lib/format";

export interface DashboardProjectRow {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImage: string;
  category: string;
  goalAmountNpr: number;
  raisedAmountNpr: number;
  deadline: string | null;
  status: "draft" | "published" | "archived";
  updatesCount: number;
  createdAt: string;
}

export default function ProjectsManagerClient({
  initialProjects,
  emailVerified,
}: {
  initialProjects: DashboardProjectRow[];
  emailVerified: boolean;
}) {
  const [projects, setProjects] = useState<DashboardProjectRow[]>(initialProjects);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("/chiya-cup.svg");
  const [category, setCategory] = useState<string>("Open-Source");
  const [goalAmountNpr, setGoalAmountNpr] = useState("25000");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [noteTargetId, setNoteTargetId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 60)
      );
    }
  }

  async function refreshProjects() {
    const res = await fetch("/api/dashboard/projects");
    if (res.ok) {
      const data = await res.json();
      setProjects(
        (data.projects ?? []).map((p: Record<string, unknown>) => ({
          _id: String(p._id),
          title: String(p.title),
          slug: String(p.slug),
          summary: String(p.summary ?? ""),
          description: String(p.description ?? ""),
          coverImage: String(p.coverImage ?? "/chiya-cup.svg"),
          category: String(p.category ?? "Open-Source"),
          goalAmountNpr: Number(p.goalAmountNpr ?? 0),
          raisedAmountNpr: Number(p.raisedAmountNpr ?? 0),
          deadline: p.deadline ? String(p.deadline) : null,
          status: (p.status as DashboardProjectRow["status"]) ?? "draft",
          updatesCount: Array.isArray(p.updates) ? p.updates.length : 0,
          createdAt: String(p.createdAt),
        }))
      );
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/dashboard/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          summary,
          description,
          coverImage,
          category,
          goalAmountNpr: Number(goalAmountNpr),
          deadline: deadline || null,
          status,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to create project.");
      } else {
        setSuccess("Project created.");
        setTitle("");
        setSlug("");
        setSummary("");
        setDescription("");
        setDeadline("");
        await refreshProjects();
      }
    } catch {
      setError("Network error while creating project.");
    } finally {
      setSubmitting(false);
    }
  }

  async function changeStatus(
    id: string,
    nextStatus: "draft" | "published" | "archived"
  ) {
    setError(null);
    setSuccess(null);
    const res = await fetch(`/api/dashboard/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statusOnly: nextStatus }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not update project status.");
      return;
    }
    setProjects((prev) =>
      prev.map((p) => (p._id === id ? { ...p, status: nextStatus } : p))
    );
    setSuccess(`Project marked ${nextStatus}.`);
  }

  async function handlePostUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!noteTargetId) return;
    setError(null);
    setSuccess(null);

    const res = await fetch(`/api/dashboard/projects/${noteTargetId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newUpdate: { title: noteTitle, body: noteBody } }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not post project update.");
      return;
    }
    setNoteTargetId(null);
    setNoteTitle("");
    setNoteBody("");
    setSuccess("Project update published.");
    await refreshProjects();
  }

  return (
    <div className="mt-6 space-y-8">
      {!emailVerified && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Verify your email address before creating or publishing goal-based
          funding projects.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Existing projects */}
      <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          Your projects
        </h2>

        {projects.length === 0 ? (
          <p className="mt-3 text-sm text-[#68665E]">
            No projects created yet. Use the form below to launch a goal-based
            project campaign.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {projects.map((proj) => {
              const pct = Math.min(
                100,
                Math.round((proj.raisedAmountNpr / Math.max(1, proj.goalAmountNpr)) * 100)
              );
              return (
                <li
                  key={proj._id}
                  className="rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-[#292824]">
                          {proj.title}
                        </h3>
                        <span className="rounded-full border border-[#EAE6DE] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#292824]">
                          {proj.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#68665E]">
                        {proj.category} · Goal {formatNpr(proj.goalAmountNpr)} · Raised{" "}
                        {formatNpr(proj.raisedAmountNpr)} ({pct}%)
                        {proj.deadline ? ` · Deadline ${formatDateNp(proj.deadline)}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {proj.status === "published" && (
                        <Link
                          href={`/projects/${proj.slug}`}
                          className="inline-flex items-center gap-1 rounded border border-[#EAE6DE] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#292824]"
                        >
                          <span>View</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                      {proj.status !== "published" && (
                        <button
                          type="button"
                          onClick={() => changeStatus(proj._id, "published")}
                          className="rounded bg-[#292824] px-2.5 py-1 text-xs font-medium text-white"
                        >
                          Publish
                        </button>
                      )}
                      {proj.status === "published" && (
                        <button
                          type="button"
                          onClick={() => changeStatus(proj._id, "draft")}
                          className="rounded border border-[#EAE6DE] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#292824]"
                        >
                          Unpublish
                        </button>
                      )}
                      {proj.status !== "archived" && (
                        <button
                          type="button"
                          onClick={() => changeStatus(proj._id, "archived")}
                          className="rounded border border-[#EAE6DE] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#68665E]"
                        >
                          Archive
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setNoteTargetId(noteTargetId === proj._id ? null : proj._id)
                        }
                        className="rounded border border-[#EAE6DE] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#292824]"
                      >
                        Post update ({proj.updatesCount})
                      </button>
                    </div>
                  </div>

                  {noteTargetId === proj._id && (
                    <form
                      onSubmit={handlePostUpdate}
                      className="mt-4 space-y-3 border-t border-[#EAE6DE] pt-4"
                    >
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={140}
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        placeholder="Update headline"
                        className="w-full rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={3}
                        required
                        minLength={10}
                        maxLength={2000}
                        value={noteBody}
                        onChange={(e) => setNoteBody(e.target.value)}
                        placeholder="Share a small update with your chiya friends..."
                        className="w-full rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#292824] px-4 py-2 text-xs font-medium text-white"
                      >
                        Publish update
                      </button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Create project */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          Launch a new project
        </h2>
        <p className="text-xs text-[#68665E]">
          Goal-based project pages let chiya friends contribute toward a specific
          creative milestone or open-source release. Contributions are voluntary
          support, not equity or investment.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="proj-title" className="block text-sm font-medium text-[#292824]">
              Project title
            </label>
            <input
              id="proj-title"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Nepali Unicode Spellchecker"
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="proj-slug" className="block text-sm font-medium text-[#292824]">
              Project URL slug
            </label>
            <input
              id="proj-slug"
              type="text"
              required
              minLength={3}
              maxLength={80}
              value={slug}
              onChange={(e) =>
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              }
              placeholder="nepali-unicode-spellchecker"
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="proj-cat" className="block text-sm font-medium text-[#292824]">
              Category
            </label>
            <select
              id="proj-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="proj-goal" className="block text-sm font-medium text-[#292824]">
              Funding goal (NPR)
            </label>
            <input
              id="proj-goal"
              type="number"
              required
              min={500}
              max={10000000}
              value={goalAmountNpr}
              onChange={(e) => setGoalAmountNpr(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="proj-deadline" className="block text-sm font-medium text-[#292824]">
              Deadline (optional)
            </label>
            <input
              id="proj-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="proj-cover" className="block text-sm font-medium text-[#292824]">
              Cover image URL
            </label>
            <input
              id="proj-cover"
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="proj-summary" className="block text-sm font-medium text-[#292824]">
            Short summary
          </label>
          <input
            id="proj-summary"
            type="text"
            maxLength={220}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="One sentence describing what this project delivers."
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="proj-desc" className="block text-sm font-medium text-[#292824]">
            Project details
          </label>
          <textarea
            id="proj-desc"
            rows={4}
            required
            minLength={20}
            maxLength={5000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain what you are building, how funds will be used, and expected milestones..."
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            aria-label="Initial project visibility"
            className="rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm"
          >
            <option value="published">Publish immediately</option>
            <option value="draft">Save as draft</option>
          </select>

          <button
            type="submit"
            disabled={submitting || !emailVerified}
            className="rounded-lg bg-[#292824] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292824] disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create project"}
          </button>
        </div>
      </form>
    </div>
  );
}
