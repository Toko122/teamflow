
"use client";

import { CalendarDays, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReportsPeriod } from "../types/reports";

type Props = {
  period: ReportsPeriod;
  onPeriodChange: (period: ReportsPeriod) => void;
  onRefresh: () => void;
  loading: boolean;
};

const periods: { label: string; value: ReportsPeriod }[] = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 },
];

export default function ReportsHeader({
  period,
  onPeriodChange,
  onRefresh,
  loading,
}: Props) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          Workspace analytics
        </div>

        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Reports
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Track your team&apos;s performance and project progress.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border bg-card p-1">
          {periods.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={period === item.value}
              onClick={() => onPeriodChange(item.value)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                period === item.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh reports"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
        </Button>
      </div>
    </div>
  );
}
