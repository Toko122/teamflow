
"use client";

import Link from "next/link";

import {
  ArrowLeft,
  FolderKanban,
  Building2,
  CalendarDays,
  CalendarClock,
  Clock3,
  AlertCircle,
  ShieldCheck,
  User,
} from "lucide-react";

import type {
  ProjectDetails,
  ProjectPermissions,
} from "../types/project-details";

type Props = {
  project: ProjectDetails;
  permissions: ProjectPermissions | null;
};

// ==========================================
// DATE HELPERS
// ==========================================

function parseDate(date: string) {
  const [year, month, day] = date.slice(0, 10)
    .split("-")
    .map(Number);

  return new Date(year, month - 1, day);
}

function formatDate(date: string) {
  return parseDate(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getToday() {
  const today = new Date();

  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
}

// ==========================================
// PROJECT HEADER
// ==========================================

export default function ProjectHeader({
  project,
  permissions,
}: Props) {
  const createdDate = formatDate(project.created_at);

  const startDate =
    project.start_date || project.created_at.slice(0, 10);

  const endDate = project.end_date;

  const start = parseDate(startDate);
  const end = endDate ? parseDate(endDate) : null;
  const today = getToday();

  const totalDays = end
    ? Math.max(
        1,
        Math.ceil(
          (end.getTime() - start.getTime()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;

  const elapsedDays = Math.max(
    0,
    Math.ceil(
      (today.getTime() - start.getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const remainingDays = end
    ? Math.ceil(
        (end.getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const timelineProgress = end
    ? Math.min(
        100,
        Math.max(0, (elapsedDays / totalDays) * 100)
      )
    : 0;

  const invalidDates = end
    ? end.getTime() < start.getTime()
    : false;

  const isOverdue =
    remainingDays !== null &&
    remainingDays < 0;

  const isDeadlineToday = remainingDays === 0;

  const role = permissions?.role ?? "member";

  const roleLabel = {
    owner: "Project Owner",
    admin: "Project Admin",
    member: "Team Member",
  }[role];

  const deadlineLabel = invalidDates
    ? "Invalid project dates"
    : isOverdue
      ? `${Math.abs(remainingDays!)} days overdue`
      : isDeadlineToday
        ? "Deadline is today"
        : `${remainingDays} days remaining`;

  return (
    <div className="space-y-6">

      {/* Back Navigation */}

      <Link
        href="/features/dashboard/page/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-violet-600"
      >
        <ArrowLeft size={17} />
        Back to projects
      </Link>

      {/* Main Header */}

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="p-6 sm:p-8">

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">

            {/* Project Information */}

            <div className="flex min-w-0 items-start gap-4">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                <FolderKanban size={28} />
              </div>

              <div className="min-w-0">

                <div className="flex flex-wrap items-center gap-2">

                  <h1 className="break-words text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                    {project.name}
                  </h1>

                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    Active
                  </span>

                </div>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                  {project.description ||
                    "No project description provided."}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-gray-400">

                  <span className="inline-flex items-center gap-1.5">
                    <Building2 size={14} />
                    {project.organization_name}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Created {createdDate}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <User size={14} />
                    {project.owner_name}
                  </span>

                </div>

              </div>
            </div>

            {/* User Role */}

            <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-violet-100 bg-violet-50 px-3 py-2">

              <ShieldCheck
                size={16}
                className="text-violet-600"
              />

              <span className="text-xs font-semibold text-violet-700">
                {roleLabel}
              </span>

            </div>

          </div>

        </div>

        {/* Project Timeline */}

        <div className="border-t border-gray-100 bg-gray-50/70 px-6 py-5 sm:px-8">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            {/* Start Date */}

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <CalendarDays size={19} />
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Start date
                </p>

                <p className="mt-0.5 text-sm font-semibold text-gray-800">
                  {formatDate(startDate)}
                </p>
              </div>

            </div>

            {/* Deadline */}

            <div className="flex items-center gap-3">

              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                isOverdue
                  ? "bg-red-50 text-red-600"
                  : "bg-orange-50 text-orange-600"
              }`}>
                <CalendarClock size={19} />
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Project deadline
                </p>

                <p className="mt-0.5 text-sm font-semibold text-gray-800">
                  {endDate
                    ? formatDate(endDate)
                    : "Not set"}
                </p>
              </div>

            </div>

            {/* Remaining Time */}

            <div className="flex items-center gap-3">

              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                isOverdue
                  ? "bg-red-50 text-red-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}>
                {isOverdue
                  ? <AlertCircle size={19} />
                  : <Clock3 size={19} />
                }
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Time remaining
                </p>

                <p className={`mt-0.5 text-sm font-semibold ${
                  isOverdue
                    ? "text-red-600"
                    : "text-gray-800"
                }`}>
                  {!endDate
                    ? "No deadline"
                    : invalidDates
                      ? "Invalid dates"
                      : deadlineLabel}
                </p>
              </div>

            </div>

          </div>

          {/* Timeline Progress */}

          {endDate && !invalidDates && (
            <div className="mt-6">

              <div className="mb-2 flex items-center justify-between gap-3">

                <p className="text-xs font-medium text-gray-500">
                  Project timeline
                </p>

                <p className="text-xs font-semibold text-gray-700">
                  {Math.round(timelineProgress)}% elapsed
                </p>

              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-200">

                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOverdue
                      ? "bg-red-500"
                      : "bg-violet-600"
                  }`}
                  style={{
                    width: `${timelineProgress}%`,
                  }}
                />

              </div>

              <p className="mt-2 text-xs text-gray-400">
                Time elapsed since the project start date.
                This does not represent task completion.
              </p>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
