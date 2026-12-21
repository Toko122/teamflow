
import {
  Search,
  LayoutGrid,
  List,
} from "lucide-react";

import type { ProjectView } from "@/app/features/dashboard/page/projects/types/project"

type ProjectsToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  view: ProjectView;
  onViewChange: (view: ProjectView) => void;
};

export default function ProjectsToolbar({
  search,
  onSearchChange,
  view,
  onViewChange,
}: ProjectsToolbarProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="relative w-full sm:max-w-md">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input aria-label="Search projects"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
          />
        </div>

        <div className="flex items-center justify-end">
          <div className="flex items-center rounded-lg border border-gray-200 p-1">

            <button
              type="button"
              onClick={() => onViewChange("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className={`rounded-md p-2 ${
                view === "grid"
                  ? "bg-violet-50 text-violet-700"
                  : "text-gray-400 hover:text-gray-700"
              }`}
            >
              <LayoutGrid size={17} />
            </button>

            <button
              type="button"
              onClick={() => onViewChange("list")}
              aria-label="List view"
              aria-pressed={view === "list"}
              className={`rounded-md p-2 ${
                view === "list"
                  ? "bg-violet-50 text-violet-700"
                  : "text-gray-400 hover:text-gray-700"
              }`}
            >
              <List size={17} />
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
