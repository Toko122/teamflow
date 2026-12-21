
import Link from "next/link";
import {
  BriefcaseBusiness,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

import type { Project } from "../types/organization";

type Props = {
  project: Project;
  index: number;
};

const iconColors = [
  "bg-violet-100 text-violet-600",
  "bg-blue-100 text-blue-600",
  "bg-emerald-100 text-emerald-600",
];

export default function OrganizationProjectCard({
  project,
  index,
}: Props) {
  const createdDate = new Date(
    project.created_at
  ).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link
      href={`/features/dashboard/page/projects/${project.id}`}
      className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
            iconColors[index % iconColors.length]
          }`}
        >
          <BriefcaseBusiness size={23} />
        </div>

        <div className="rounded-lg p-2 text-gray-400 transition group-hover:bg-violet-50 group-hover:text-violet-600">
          <ArrowUpRight size={19} />
        </div>
      </div>

      <div className="mt-5">
        <h3 className="truncate text-base font-bold text-gray-900 transition group-hover:text-violet-700">
          {project.name}
        </h3>

        <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
          {project.description ||
            "No description provided."}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          <CalendarDays size={14} />
          {createdDate}
        </span>

        <span className="flex items-center gap-1 text-xs font-semibold text-violet-600">
          Open Project
          <ArrowUpRight size={14} />
        </span>
      </div>
    </Link>
  );
}
