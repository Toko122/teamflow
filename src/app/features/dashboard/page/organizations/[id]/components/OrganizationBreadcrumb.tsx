
import Link from "next/link";
import { ChevronRight } from "lucide-react";

type Props = {
  organizationName: string;
};

export default function OrganizationBreadcrumb({
  organizationName,
}: Props) {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-400">
      <Link
        href="/features/dashboard/page"
        className="transition hover:text-gray-700"
      >
        Dashboard
      </Link>

      <ChevronRight size={15} />

      <Link
        href="/features/dashboard/page/organizations"
        className="transition hover:text-gray-700"
      >
        Organizations
      </Link>

      <ChevronRight size={15} />

      <span className="truncate font-medium text-gray-700">
        {organizationName}
      </span>
    </div>
  );
}
