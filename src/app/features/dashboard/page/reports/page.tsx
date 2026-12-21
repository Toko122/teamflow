
"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import ReportsHeader from "./components/ReportsHeader";
import ReportsOverview from "./components/ReportsOverview";
import ReportsCharts from "./components/ReportsCharts";
import ProjectPerformance from "./components/ProjectPerformance";

import type {
  ReportsData,
  ReportsPeriod,
} from "./types/reports";

export default function ReportsPage() {
  const [period, setPeriod] = useState<ReportsPeriod>(30);
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
           `/features/dashboard/page/reports/api?period=${period}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load reports."
          );
        }

        setData(result as ReportsData);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        console.error("[REPORTS PAGE] Fetch error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [period]
  );

  useEffect(() => {
    const controller = new AbortController();

    void fetchReports(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchReports]);

  const handleRefresh = () => {
    void fetchReports();
  };

  return (
    <div className="min-h-screen space-y-6 bg-background p-4 sm:p-6 lg:p-8">
      <ReportsHeader
        period={period}
        onPeriodChange={setPeriod}
        onRefresh={handleRefresh}
        loading={loading}
      />

      {error && (
        <Card className="rounded-2xl border-rose-200 bg-rose-50/50">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />

              <div>
                <p className="text-sm font-semibold text-rose-700">
                  Unable to load reports
                </p>

                <p className="mt-1 text-sm text-rose-600">
                  {error}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
              className="border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {loading && !data ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />

          <p className="text-sm text-muted-foreground">
            Preparing your reports...
          </p>
        </div>
      ) : data ? (
        <div className="space-y-6">
          <section>
            <div className="mb-4">
              <h2 className="text-base font-semibold">
                Workspace overview
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                A snapshot of your projects and tasks.
              </p>
            </div>

            <ReportsOverview data={data.overview} />
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-base font-semibold">
                Analytics
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Understand task distribution and team productivity.
              </p>
            </div>

            <ReportsCharts data={data} />
          </section>

          <section>
            <ProjectPerformance data={data.projects} />
          </section>

          <p className="pb-2 text-center text-xs text-muted-foreground">
            Reports are based on projects you have access to.
          </p>
        </div>
      ) : !error ? (
        <div className="flex min-h-[250px] items-center justify-center text-sm text-muted-foreground">
          No report data available.
        </div>
      ) : null}
    </div>
  );
}
