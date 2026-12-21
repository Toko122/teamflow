
"use client";

import { useMemo } from "react";
import { Pie, PieChart, Cell } from "recharts";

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

import type { OverviewStats } from "../types/overview";

interface Props {
  stats: OverviewStats;
}

const chartConfig = {
  owned: {
    label: "Owned",
    color: "var(--chart-1)",
  },
  participating: {
    label: "Participating",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export default function ProjectOwnershipChart({ stats }: Props) {
  const chartData = useMemo(
    () => [
      {
        name: "owned",
        value: stats.ownedProjects,
        fill: "var(--color-owned)",
      },
      {
        name: "participating",
        value: stats.participatingProjects,
        fill: "var(--color-participating)",
      },
    ],
    [stats.ownedProjects, stats.participatingProjects]
  );

  const total = stats.totalProjects;

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader>
        <CardTitle className="text-base">
          Project Ownership
        </CardTitle>
        <CardDescription>
          Distribution of your projects.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="relative min-w-0">
          <ChartContainer
            config={chartConfig}
            className="mx-auto h-[230px] w-full max-w-[320px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />

              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={90}
                paddingAngle={4}
                strokeWidth={3}
                isAnimationActive={false}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.fill}
                  />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold tabular-nums">
              {total}
            </span>
            <span className="text-xs text-muted-foreground">
              Total Projects
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {chartData.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 rounded-lg border p-3"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.fill }}
              />

              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">
                  {item.name === "owned"
                    ? "Owned"
                    : "Participating"}
                </p>
                <p className="text-lg font-semibold tabular-nums">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {total === 0 && (
          <p className="text-center text-xs text-muted-foreground">
            No projects available yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
