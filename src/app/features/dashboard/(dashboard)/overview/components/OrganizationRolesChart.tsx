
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

import type { OverviewOrganization } from "../types/overview";

interface Props {
  organizations: OverviewOrganization[];
}

const chartConfig = {
  owner: {
    label: "Owner",
    color: "var(--chart-1)",
  },
  admin: {
    label: "Admin",
    color: "var(--chart-3)",
  },
  member: {
    label: "Member",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

const roleColors: Record<string, string> = {
  owner: "var(--color-owner)",
  admin: "var(--color-admin)",
  member: "var(--color-member)",
};

export default function OrganizationRolesChart({
  organizations,
}: Props) {
  const chartData = useMemo(() => {
    const counts = {
      owner: 0,
      admin: 0,
      member: 0,
    };

    organizations.forEach((organization) => {
      const role = organization.user_role;

      if (role in counts) {
        counts[role as keyof typeof counts]++;
      }
    });

    return Object.entries(counts).map(([role, value]) => ({
      role,
      value,
      fill: roleColors[role],
    }));
  }, [organizations]);

  const total = organizations.length;

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader>
        <CardTitle className="text-base">
          Organization Roles
        </CardTitle>
        <CardDescription>
          Your roles across organizations.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {total > 0 ? (
          <>
            <ChartContainer
              config={chartConfig}
              className="mx-auto h-[230px] w-full max-w-[320px]"
            >
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                    />
                  }
                />

                <Pie
                  data={chartData.filter((item) => item.value > 0)}
                  dataKey="value"
                  nameKey="role"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={4}
                  strokeWidth={3}
                  isAnimationActive={false}
                >
                  {chartData
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.role}
                        fill={item.fill}
                      />
                    ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className="space-y-3">
              {chartData.map((item) => (
                <div
                  key={item.role}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="text-sm capitalize">
                      {item.role}
                    </span>
                  </div>

                  <span className="text-sm font-semibold tabular-nums">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            No organizations available.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
