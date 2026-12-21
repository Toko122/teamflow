
import Link from "next/link";
import {
  FolderPlus,
  Search,
  Plus,
} from "lucide-react";

type Props = {
  isSearching: boolean;
};

export default function OrganizationEmptyState({
  isSearching,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
        {isSearching ? (
          <Search size={28} />
        ) : (
          <FolderPlus size={28} />
        )}
      </div>

      <h3 className="mt-5 text-lg font-bold text-gray-900">
        {isSearching ? "No projects found" : "No projects yet"}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
        {isSearching
          ? "Try searching with a different project name."
          : "This organization doesn't have any projects yet. Create your first project and start collaborating with your team."}
      </p>

      {!isSearching && (
        <Link
          href="/features/dashboard/page/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
        >
          <Plus size={17} />
          Create First Project
        </Link>
      )}
    </div>
  );
}
