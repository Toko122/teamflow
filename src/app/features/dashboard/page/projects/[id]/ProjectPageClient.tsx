
"use client";

import {
  AlertCircle,
  ArrowLeft,
  FolderKanban,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { useProjectDetails } from "./hooks/useProjectDetails";

import ProjectHeader from "./components/ProjectHeader";
import ProjectStats from "./components/ProjectStats";
import ProjectTeam from "./components/ProjectTeam";
import ProjectOverview from "./components/ProjectOverview";
import ProjectInfo from "./components/ProjectInfo";

// Project Tasks
import ProjectTaskBoard from "./components/tasks/ProjectTaskBoard";

type Props = {
  projectId: string;
};

// ==========================================
// PROJECT LOADING
// ==========================================

function ProjectLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1500px] space-y-7 px-4 py-7 sm:px-6 lg:px-8">

        <Skeleton className="h-4 w-44" />

        <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
          <CardContent className="space-y-5 p-6 sm:p-8">

            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-xl" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64 max-w-full" />
              </div>
            </div>

            <Separator />

            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-9 w-28 rounded-lg" />
              <Skeleton className="h-9 w-28 rounded-lg" />
              <Skeleton className="h-9 w-28 rounded-lg" />
            </div>

          </CardContent>
        </Card>

        {/* Stats skeleton */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card
              key={index}
              className="rounded-2xl border-slate-200 shadow-sm"
            >
              <CardContent className="space-y-3 p-5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3 w-36" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Task Board skeleton */}

        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-[260px] rounded-2xl"
              />
            ))}
          </div>
        </div>

        {/* Content skeleton */}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            <Skeleton className="h-[360px] rounded-2xl" />
          </div>

          <div className="space-y-5">
            <Skeleton className="h-[220px] rounded-2xl" />
            <Skeleton className="h-[180px] rounded-2xl" />
          </div>
        </div>

      </div>
    </div>
  );
}

// ==========================================
// PROJECT ERROR
// ==========================================

function ProjectError({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F8FAFC] px-4 py-10">

      <Card className="w-full max-w-lg rounded-2xl border-slate-200 bg-white shadow-sm">
        <CardContent className="flex flex-col items-center px-6 py-10 text-center sm:px-10">

          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-100 bg-red-50">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>

          <Badge
            variant="outline"
            className="mb-3 border-red-200 bg-red-50 text-red-700"
          >
            Project unavailable
          </Badge>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Unable to load project
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
            {message ||
              "The project could not be found or you don't have permission to access it."}
          </p>

          <div className="mt-7 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">

            <Button
              variant="outline"
              className="border-slate-200"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go back
            </Button>

            <Button
              className="bg-slate-900 text-white hover:bg-slate-800"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try again
            </Button>

          </div>

        </CardContent>
      </Card>

    </div>
  );
}

// ==========================================
// MAIN PROJECT PAGE
// ==========================================

export default function ProjectPageClient({
  projectId,
}: Props) {

  const {
    project,
    members,
    permissions,
    loading,
    error,
  } = useProjectDetails(projectId);

  // Loading

  if (loading) {
    return <ProjectLoading />;
  }

  // Error

  if (error || !project || !permissions) {
    return (
      <ProjectError
        message={error || "Unable to load project details."}
      />
    );
  }

  // Main UI

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      <div className="mx-auto max-w-[1500px] space-y-7 px-4 py-7 sm:px-6 lg:px-8">

        {/* Breadcrumb */}

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-2 text-sm text-slate-500">

            <FolderKanban className="h-4 w-4 text-slate-400" />

            <span>Workspace</span>

            <span className="text-slate-300">/</span>

            <span className="font-medium text-slate-800">
              Project details
            </span>

          </div>

          <Badge
            variant="outline"
            className="gap-1.5 border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Project workspace
          </Badge>

        </div>

        {/* Project Header */}

        <section>
          <ProjectHeader
            project={project}
            permissions={permissions}
          />
        </section>

        {/* Project Statistics */}

        <section className="space-y-3">

          <div className="flex items-center gap-2">

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="h-4 w-4" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Project statistics
              </h2>

              <p className="text-xs text-slate-500">
                An overview of your project&apos;s activity and team.
              </p>
            </div>

          </div>

          <ProjectStats
            members={members}
            project={project}
          />

        </section>

        <Separator className="bg-slate-200" />

        {/* ======================================
            PROJECT TASK BOARD
        ====================================== */}

        <section className="space-y-4">

          <ProjectTaskBoard
            projectId={projectId}
            members={members}
            permissions={permissions}
          />

        </section>

        <Separator className="bg-slate-200" />

        {/* ======================================
            PROJECT TEAM AND INFORMATION
        ====================================== */}

        <section className="space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Project workspace
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your team and review project information.
              </p>
            </div>

            <Badge
              variant="secondary"
              className="border border-slate-200 bg-white text-slate-600"
            >
              <Users className="mr-1.5 h-3.5 w-3.5" />

              {members.length}{" "}
              {members.length === 1 ? "member" : "members"}
            </Badge>

          </div>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">

            {/* Main column */}

            <div className="min-w-0 space-y-6 xl:col-span-2">

              <ProjectTeam members={members} />

            </div>

            {/* Sidebar */}

            <aside className="min-w-0 space-y-6">

              <ProjectOverview members={members} />

              <ProjectInfo project={project} />

            </aside>

          </div>

        </section>

        {/* Footer */}

        <div className="flex items-center justify-between border-t border-slate-200 pt-5">

          <p className="text-xs text-slate-400">
            Project workspace
          </p>

          <p className="text-xs text-slate-400">
            TeamFlow
          </p>

        </div>

      </div>

    </div>
  );
}
