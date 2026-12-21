
import { Search } from "lucide-react";

type OrganizationsToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
};

export default function OrganizationsToolbar({
  search,
  onSearchChange,
}: OrganizationsToolbarProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-3">
      <div className="relative max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input aria-label="Search organizations"
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search organizations..."
          className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
        />
      </div>
    </div>
  );
}
