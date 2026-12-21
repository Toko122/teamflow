
"use client";

import { RefreshCw, LayoutDashboard } from "lucide-react";

import { Button } from "@/components/ui/button";

interface Props {
  onRefresh: () => void;
  loading: boolean;
}

export default function OverviewHeader({
  onRefresh,
  loading,
}: Props) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LayoutDashboard className="h-4 w-4" />
          <span>Workspace</span>
          <span>/</span>
          <span className="text-foreground">Overview</span>
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Overview
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Monitor your organizations, projects and workspace activity.
          </p>
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={loading}
        className="w-fit gap-2"
      >
        <RefreshCw
          className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
        />
        Refresh
      </Button>
    </div>
  );
}
