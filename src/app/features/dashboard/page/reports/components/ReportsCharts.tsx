
import TaskStatusChart from "./TaskStatusChart";
import ProductivityChart from "./ProductivityChart";
import PriorityChart from "./PriorityChart";
import type { ReportsData } from "../types/reports";

type Props = {
  data: ReportsData;
};

export default function ReportsCharts({ data }: Props) {
  return (
    <div className="space-y-4">
      <ProductivityChart data={data.productivity} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <TaskStatusChart data={data.statusDistribution} />
        </div>

        <div className="xl:col-span-2">
          <PriorityChart data={data.priorityDistribution} />
        </div>
      </div>
    </div>
  );
}
