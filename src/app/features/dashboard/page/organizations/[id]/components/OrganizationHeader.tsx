
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  Settings,
} from "lucide-react";

import type { Organization } from "../types/organization";

type Props = {
  organization: Organization;
};

export default function OrganizationHeader({
  organization,
}: Props) {
  const createdDate = new Date(
    organization.created_at
  ).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Building2 size={30} />
          </div>

          <div className="min-w-0">
            <span className="mb-2 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              Organization Workspace
            </span>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {organization.name}
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
              {organization.description ||
                "Manage your organization's projects and team in one place."}
            </p>

            <p className="mt-3 flex items-center gap-2 text-xs text-gray-400">
              <CalendarDays size={14} />
              Created {createdDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/features/dashboard/page/organizations"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Building2 size={17} />
            Organizations
          </Link>
        </div>
      </div>
    </section>
  );
}
