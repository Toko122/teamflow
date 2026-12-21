
import ProjectOwnershipChart from "./ProjectOwnershipChart";
import ProjectsByOrganizationChart from "./ProjectsByOrganizationChart";
import OrganizationRolesChart from "./OrganizationRolesChart";

import type {
  OverviewStats,
  OverviewProject,
  OverviewOrganization,
} from "../types/overview";

interface Props {
  stats: OverviewStats;
  projects: OverviewProject[];
  organizations: OverviewOrganization[];
}

export default function OverviewCharts({
  stats,
  projects,
  organizations,
}: Props) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight">
          Analytics
        </h2>

        <p className="text-sm text-muted-foreground">
          Visual insights into your workspace.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        <ProjectOwnershipChart stats={stats} />

        <ProjectsByOrganizationChart
          projects={projects}
        />

        <OrganizationRolesChart
          organizations={organizations}
        />
      </div>
    </section>
  );
}
