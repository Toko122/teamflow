
import { Plus } from "lucide-react";

type ProjectsHeaderProps = {
  onCreateClick: () => void;
};

export default function ProjectsHeader({
  onCreateClick,
}: ProjectsHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
          <span>Workspace</span>
          <span>/</span>
          <span className="font-medium text-gray-600">
            Projects
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Projects
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your projects and keep your team moving forward.
        </p>
      </div>

      <button
        type="button"
        onClick={onCreateClick}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md"
      >
        <Plus size={18} />
        New Project
      </button>
    </div>
  );
}
