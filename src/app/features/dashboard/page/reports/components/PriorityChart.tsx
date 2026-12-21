
"use client";

import {
  Cell,
  Pie,
  PieChart,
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
} from "@/components/ui/chart";

import type { ReportsData } from "../types/reports";

const priorityColors: Record<string, string> = {
  low: "#94a3b8",
  medium: "#60a5fa",
  high: "#f59e0b",
  urgent: "#f43f5e",
};

type Props = {
  data: ReportsData["priorityDistribution"];
};

export default function PriorityChart({ data }: Props) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="h-full rounded-2xl border-border/70 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Task priorities
        </CardTitle>

        <CardDescription>
          Understand how work is distributed by priority.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {total === 0 ? (
          <div className="flex h-[230px] items-center justify-center text-sm text-muted-foreground">
            No priority data available.
          </div>
        ) : (
          <>
            <div className="relative">
              <ChartContainer
                config={{
                  count: {
                    label: "Tasks",
                  },
                }}
                className="mx-auto h-[220px] max-w-[280px]"
              >
                <PieChart>
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                  />

                  <Pie
                    data={data}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={65}
                    outerRadius={92}
                    paddingAngle={4}
                    strokeWidth={0}
                  >
                    {data.map((item) => (
                      <Cell
                        key={item.priority}
                        fill={
                          priorityColors[item.priority] ?? "#94a3b8"
                        }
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
                  Total tasks
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              {data.map((item) => (
                <div
                  key={item.priority}
                  className="flex items-center gap-2"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        priorityColors[item.priority] ?? "#94a3b8",
                    }}
                  />

                  <span className="text-xs text-muted-foreground">
                    {item.label}
                  </span>

                  <span className="ml-auto text-sm font-semibold tabular-nums">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
