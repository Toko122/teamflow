
"use client";

import { lazy, Suspense } from "react";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { useOverview } from "./overview/hooks/useOverview";

import OverviewHeader from "./overview/components/OverviewHeader";
import OverviewStats from "./overview/components/OverviewStats";
import ProjectBreakdown from "./overview/components/ProjectBreakdown";
import OrganizationOverview from "./overview/components/OrganizationOverview";
import RecentProjects from "./overview/components/RecentProjects";
import OverviewSkeleton from "./overview/components/OverviewSkeleton";

const OverviewCharts = lazy(
  () => import("./overview/components/OverviewCharts")
);

export default function OverviewPage() {
  const {
    data,
    loading,
    error,
    refresh,
  } = useOverview();

  // Initial loading
  if (loading && !data) {
    return <OverviewSkeleton />;
  }

  // Initial error
  if (error && !data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="rounded-full bg-destructive/10 p-4">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>

        <h2 className="mt-5 text-lg font-semibold">
          Unable to load overview
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error || "Something went wrong while loading your workspace."}
        </p>

        <Button
          onClick={refresh}
          variant="outline"
          className="mt-5 gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-9 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <OverviewHeader
        onRefresh={refresh}
        loading={loading}
      />

      {/* Refresh error without losing loaded data */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <OverviewStats stats={data.stats} />

      {/* Analytics */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="h-[390px] animate-pulse rounded-xl bg-muted" />
            <div className="h-[390px] animate-pulse rounded-xl bg-muted" />
            <div className="h-[390px] animate-pulse rounded-xl bg-muted" />
          </div>
        }
      >
        <OverviewCharts
          stats={data.stats}
          projects={data.projects}
          organizations={data.organizations}
        />
      </Suspense>

      {/* Workspace details */}
      <section className="grid min-w-0 grid-cols-1 gap-8 border-t pt-8 lg:grid-cols-2 lg:gap-10">
        <ProjectBreakdown
          ownedProjects={data.ownedProjects}
          participatingProjects={data.participatingProjects}
          totalProjects={data.stats.totalProjects}
        />

        <OrganizationOverview
          organizations={data.organizations}
        />
      </section>

      {/* Recent projects */}
      <section className="space-y-4 border-t pt-8">
        <RecentProjects
          projects={data.recentProjects}
        />
      </section>

      {/* Footer */}
      <footer className="border-t pt-5">
        <p className="text-center text-xs text-muted-foreground">
          Workspace Overview · Your projects and organizations in one place.
        </p>
      </footer>

    </div>
  );
}
