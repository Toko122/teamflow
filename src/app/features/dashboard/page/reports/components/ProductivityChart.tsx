
"use client";

import {
  Area,
  AreaChart,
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
  completed: {
    label: "Completed tasks",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

type Props = {
  data: ReportsData["productivity"];
};

export default function ProductivityChart({ data }: Props) {
  const totalCompleted = data.reduce(
    (sum, item) => sum + item.completed,
    0
  );

  return (
    <Card className="rounded-2xl border-border/70 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <CardTitle className="text-base font-semibold">
            Productivity
          </CardTitle>

          <CardDescription className="mt-1">
            Tasks completed during the selected period.
          </CardDescription>
        </div>

        <div className="text-right">
          <p className="text-2xl font-semibold tabular-nums">
            {totalCompleted}
          </p>
          <p className="text-xs text-muted-foreground">
            Completed
          </p>
        </div>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            No productivity data available.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[280px] w-full"
          >
            <AreaChart
              accessibilityLayer
              data={data}
              margin={{ left: 0, right: 8, top: 8 }}
            >
              <defs>
                <linearGradient
                  id="productivityGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--color-completed)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-completed)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={28}
                tick={{ fontSize: 11 }}
              />

              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={30}
                tick={{ fontSize: 11 }}
              />

              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />

              <Area
                type="monotone"
                dataKey="completed"
                stroke="var(--color-completed)"
                strokeWidth={2.5}
                fill="url(#productivityGradient)"
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
