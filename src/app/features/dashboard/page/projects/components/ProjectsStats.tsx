
import { Layers3 } from "lucide-react";
import StatCard from "./StatCard";

type ProjectsStatsProps = {
  totalProjects: number;
};

export default function ProjectsStats({
  totalProjects,
}: ProjectsStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        icon={<Layers3 size={20} />}
        label="Total Projects"
        value={totalProjects}
        color="violet"
      />
    </div>
  );
}
