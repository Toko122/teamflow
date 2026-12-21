
import { Building2, Plus } from "lucide-react";

type OrganizationsHeaderProps = {
  onCreateClick: () => void;
};

export default function OrganizationsHeader({
  onCreateClick,
}: OrganizationsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <Building2 size={21} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Organizations
          </h1>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          Manage your organizations, members and shared workspace.
        </p>
      </div>

      <button
        type="button"
        onClick={onCreateClick}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
      >
        <Plus size={18} />
        Create Organization
      </button>
    </div>
  );
}
