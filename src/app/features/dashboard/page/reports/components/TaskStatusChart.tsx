
"use client";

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

import type { ReportsData } from "../types/reports";

const chartConfig = {
  count: {
    label: "Tasks",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type Props = {
  data: ReportsData["statusDistribution"];
};

export default function TaskStatusChart({ data }: Props) {
  return (
    <Card className="h-full rounded-2xl border-border/70 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Task status
        </CardTitle>
        <CardDescription>
          Distribution of tasks across workflow stages.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
            No task data available yet.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[260px] w-full"
          >
            <BarChart
              accessibilityLayer
              data={data}
              layout="vertical"
              margin={{ left: 8, right: 16 }}
            >
              <CartesianGrid
                horizontal={false}
                strokeDasharray="3 3"
              />

              <XAxis
                type="number"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                type="category"
                dataKey="label"
                width={105}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
              />

              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />

              <Bar
                dataKey="count"
                fill="var(--color-count)"
                radius={[0, 6, 6, 0]}
                barSize={22}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
