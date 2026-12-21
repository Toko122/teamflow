
import { ArrowUpRight, CircleAlert, FolderKanban } from "lucide-react";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

import type { ReportsData } from "../types/reports";

type Props = {
  data: ReportsData["projects"];
};

export default function ProjectPerformance({ data }: Props) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base font-semibold">
            Project performance
          </CardTitle>

          <CardDescription className="mt-1">
            Progress overview of your most active projects.
          </CardDescription>
        </div>

        <Link
          href="/features/dashboard/page/projects"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View projects
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 text-center">
            <div className="rounded-xl bg-muted p-3">
              <FolderKanban className="h-6 w-6 text-muted-foreground" />
            </div>

            <div>
              <p className="text-sm font-medium">
                No projects yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create a project to see its performance here.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {data.map((project) => (
              <div key={project.id} className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {project.name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {project.completedTasks} of {project.totalTasks} tasks completed
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {project.overdueTasks > 0 && (
                      <Badge
                        variant="outline"
                        className="gap-1 border-rose-200 bg-rose-50 text-rose-600"
                      >
                        <CircleAlert className="h-3 w-3" />
                        {project.overdueTasks} overdue
                      </Badge>
                    )}

                    <span className="text-sm font-semibold tabular-nums">
                      {project.progress}%
                    </span>
                  </div>
                </div>

                <Progress
                  value={project.progress}
                  className="h-2"
                />

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                  <span>
                    <span className="font-medium text-emerald-600">
                      {project.completedTasks}
                    </span>{" "}
                    completed
                  </span>

                  <span>
                    <span className="font-medium text-blue-600">
                      {project.activeTasks}
                    </span>{" "}
                    active
                  </span>

                  <span>
                    <span className="font-medium text-rose-600">
                      {project.overdueTasks}
                    </span>{" "}
                    overdue
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
