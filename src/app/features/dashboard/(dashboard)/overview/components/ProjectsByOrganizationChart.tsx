
"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import type { OverviewProject } from "../types/overview";

interface Props {
  projects: OverviewProject[];
}

const chartConfig = {
  projects: {
    label: "Projects",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export default function ProjectsByOrganizationChart({
  projects,
}: Props) {
  const chartData = useMemo(() => {
    const groups = new Map<string, number>();

    projects.forEach((project) => {
      const name = project.organization_name || "Unknown";

      groups.set(name, (groups.get(name) || 0) + 1);
    });

    return Array.from(groups.entries())
      .map(([organization, count]) => ({
        organization,
        projects: count,
      }))
      .sort((a, b) => b.projects - a.projects)
      .slice(0, 8);
  }, [projects]);

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader>
        <CardTitle className="text-base">
          Projects by Organization
        </CardTitle>

        <CardDescription>
          Project distribution across your organizations.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {chartData.length > 0 ? (
          <ChartContainer
            config={chartConfig}
            className="h-[280px] w-full min-w-0"
          >
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 12,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="organization"
                hide
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                width={35}
              />

              <ChartTooltip
                cursor={{ fill: "var(--muted)", opacity: 0.35 }}
                content={
                  <ChartTooltipContent
                    labelKey="organization"
                  />
                }
              />

              <Bar
                dataKey="projects"
                fill="var(--color-projects)"
                radius={[5, 5, 0, 0]}
                maxBarSize={42}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            No project data available.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
