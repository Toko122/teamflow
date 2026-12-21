
import {
  CheckCircle2,
  Clock3,
  ListTodo,
  AlertTriangle,
  Eye,
} from "lucide-react";

import type { MyTask } from "../types/task";

type Props = {
  tasks: MyTask[];
};

export default function MyTasksStats({ tasks }: Props) {
  const stats = [
    {
      label: "Total tasks",
      value: tasks.length,
      icon: ListTodo,
      iconClass: "bg-slate-100 text-slate-700",
    },
    {
      label: "In progress",
      value: tasks.filter(
        (task) => task.status === "in_progress"
      ).length,
      icon: Clock3,
      iconClass: "bg-amber-50 text-amber-700",
    },
    {
      label: "In review",
      value: tasks.filter(
        (task) => task.status === "in_review"
      ).length,
      icon: Eye,
      iconClass: "bg-violet-50 text-violet-700",
    },
    {
      label: "Completed",
      value: tasks.filter(
        (task) => task.status === "done"
      ).length,
      icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Overdue",
      value: tasks.filter((task) => {
        if (!task.due_date || task.status === "done") {
          return false;
        }

        return (
          new Date(`${task.due_date.slice(0, 10)}T23:59:59`) <
          new Date()
        );
      }).length,
      icon: AlertTriangle,
      iconClass: "bg-red-50 text-red-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>

              <div className={`rounded-lg p-2 ${stat.iconClass}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              {stat.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
