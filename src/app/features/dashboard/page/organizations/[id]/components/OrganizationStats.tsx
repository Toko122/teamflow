
import {
  FolderKanban,
  Layers3,
  CalendarDays,
} from "lucide-react";

import OrganizationStatCard from "./OrganizationStatCard";

type Props = {
  projectsCount: number;
  createdAt: string;
};

export default function OrganizationStats({
  projectsCount,
  createdAt,
}: Props) {
  const date = new Date(createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      year: "numeric",
    }
  );

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <OrganizationStatCard
        icon={<FolderKanban size={21} />}
        label="Total Projects"
        value={projectsCount}
        color="violet"
      />

      <OrganizationStatCard
        icon={<Layers3 size={21} />}
        label="Workspace"
        value="Organization"
        color="blue"
      />

      <OrganizationStatCard
        icon={<CalendarDays size={21} />}
        label="Created"
        value={date}
        color="amber"
      />
    </section>
  );
}
