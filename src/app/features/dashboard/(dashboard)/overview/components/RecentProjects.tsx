
import Link from "next/link";

import {
  ArrowRight,
  Clock3,
  FolderKanban,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { OverviewProject } from "../types/overview";

interface Props {
  projects: OverviewProject[];
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export default function RecentProjects({ projects }: Props) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Recent Projects
          </h2>

          <p className="text-sm text-muted-foreground">
            Your latest project activity.
          </p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <FolderKanban className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />

          <p className="text-sm font-medium">
            No recent projects
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Your recently created projects will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {projects.slice(0, 6).map((project) => (
            <Link
              key={project.id}
              href={`/features/dashboard/page/projects/${project.id}`}
              className="group flex min-w-0 items-center gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50"
            >
              <div className="shrink-0 rounded-lg bg-primary/10 p-3">
                <FolderKanban className="h-5 w-5 text-primary" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold group-hover:text-primary">
                  {project.name}
                </p>

                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {project.organization_name}
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <Clock3 className="h-3 w-3 text-muted-foreground" />

                  <span className="text-xs text-muted-foreground">
                    {formatDate(project.created_at)}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                <Badge
                  variant="secondary"
                  className="capitalize"
                >
                  {project.user_role}
                </Badge>

                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
