
import {
  FolderKanban,
  FolderCheck,
  Users,
  Building2,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import type { OverviewStats as Stats } from "../types/overview";

interface Props {
  stats: Stats;
}

const statConfig = [
  {
    key: "totalProjects",
    label: "Total Projects",
    description: "Across all workspaces",
    icon: FolderKanban,
  },
  {
    key: "ownedProjects",
    label: "Owned Projects",
    description: "Projects you manage",
    icon: FolderCheck,
  },
  {
    key: "totalOrganizations",
    label: "Organizations",
    description: "Your workspaces",
    icon: Building2,
  },
  {
    key: "memberOrganizations",
    label: "Team Memberships",
    description: "Organizations you joined",
    icon: Users,
  },
] as const;

export default function OverviewStats({ stats }: Props) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight">
          Workspace statistics
        </h2>
        <p className="text-sm text-muted-foreground">
          A quick summary of your workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.key}
              className="min-w-0 transition-colors hover:bg-muted/30"
            >
              <CardContent className="flex items-start justify-between p-5">
                <div className="min-w-0 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </p>

                  <p className="text-3xl font-semibold tracking-tight tabular-nums">
                    {stats[item.key]}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <div className="rounded-lg border bg-muted/50 p-2.5">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
