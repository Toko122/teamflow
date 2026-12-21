
import Link from "next/link";

import {
  Folder,
  ArrowUpRight,
  CalendarDays,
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

export default function ProjectList({ projects }: Props) {
  if (projects.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center">
        <Folder className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />

        <p className="text-sm font-medium">
          No projects found
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Projects will appear here when available.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {projects.map((project) => (
        <Link
          key={project.id}
          href={`/features/dashboard/page/projects/${project.id}`}
          className="group flex min-w-0 items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-muted p-2">
              <Folder className="h-4 w-4 text-muted-foreground" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium transition-colors group-hover:text-primary">
                {project.name}
              </p>

              <p className="mt-1 truncate text-xs text-muted-foreground">
                {project.organization_name}
              </p>

              <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="h-3 w-3" />
                {formatDate(project.created_at)}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Badge
              variant={project.user_role === "owner" ? "default" : "secondary"}
              className="capitalize"
            >
              {project.user_role}
            </Badge>

            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
        </Link>
      ))}
    </div>
  );
}
