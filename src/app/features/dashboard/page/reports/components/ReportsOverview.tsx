
import {
  BriefcaseBusiness,
  CheckCircle2,
  CircleAlert,
  ListTodo,
  TrendingUp,
  Clock3,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import type { ReportsData } from "../types/reports";

type Props = {
  data: ReportsData["overview"];
};

export default function ReportsOverview({ data }: Props) {
  const stats = [
    {
      label: "Total projects",
      value: data.totalProjects,
      description: "Accessible projects",
      icon: BriefcaseBusiness,
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      label: "Total tasks",
      value: data.totalTasks,
      description: "Across all projects",
      icon: ListTodo,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active tasks",
      value: data.activeTasks,
      description: "Not completed yet",
      icon: Clock3,
      iconStyle: "bg-amber-50 text-amber-600",
    },
    {
      label: "Completed",
      value: data.completedTasks,
      description: "Successfully finished",
      icon: CheckCircle2,
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Overdue",
      value: data.overdueTasks,
      description: "Past their due date",
      icon: CircleAlert,
      iconStyle: "bg-rose-50 text-rose-600",
    },
    {
      label: "Completion rate",
      value: `${data.completionRate}%`,
      description: "Completed / total tasks",
      icon: TrendingUp,
      iconStyle: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card
            key={stat.label}
            className="rounded-2xl border-border/70 shadow-sm transition-shadow hover:shadow-md"
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </p>

                  <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconStyle}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
