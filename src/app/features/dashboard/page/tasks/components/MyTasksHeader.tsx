
import { CheckSquare, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  onRefresh: () => void;
  loading: boolean;
  totalTasks: number;
};

export default function MyTasksHeader({
  onRefresh,
  loading,
  totalTasks,
}: Props) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-700">
          <CheckSquare className="h-4 w-4" />
          Personal workspace
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          My Tasks
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          All your assigned work, organized by project.
        </p>

        <p className="mt-2 text-xs text-slate-400">
          {totalTasks} assigned tasks across your projects
        </p>
      </div>

      <Button
        variant="outline"
        onClick={onRefresh}
        disabled={loading}
        className="w-fit border-slate-200 bg-white"
      >
        <RefreshCw
          className={`mr-2 h-4 w-4 ${
            loading ? "animate-spin" : ""
          }`}
        />
        Refresh
      </Button>
    </div>
  );
}
