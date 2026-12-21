
import {
  Users,
  ShieldCheck,
  Crown,
  CalendarDays,
} from "lucide-react";

import type {
  ProjectDetails,
  ProjectTeamMember,
} from "../types/project-details";

type Props = {
  project: ProjectDetails;
  members: ProjectTeamMember[];
};

export default function ProjectStats({ project, members }: Props) {
  const admins = members.filter(
    (member) => member.role === "admin"
  ).length;

  const ownerCount = members.filter(
    (member) => member.role === "owner"
  ).length;

  const stats = [
    {
      title: "Team Members",
      value: members.length,
      description: "People in this project",
      icon: Users,
      color: "violet",
      featured: true,
    },
    {
      title: "Administrators",
      value: admins,
      description: "Members with admin role",
      icon: ShieldCheck,
      color: "blue",
    },
    {
      title: "Project Owner",
      value: ownerCount,
      description: "Project ownership",
      icon: Crown,
      color: "amber",
    },
    {
      title: "Created",
      value: new Date(project.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      description: "Project creation date",
      icon: CalendarDays,
      color: "emerald",
    },
  ];

  const colors: Record<string, string> = {
    violet: "bg-violet-50 text-violet-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              stat.featured
                ? "border-violet-200 ring-1 ring-violet-100"
                : "border-gray-100"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                {stat.title}
              </p>

              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[stat.color]}`}>
                <Icon size={19} />
              </div>
            </div>

            <p className="mt-5 text-3xl font-bold tracking-tight text-gray-900">
              {stat.value}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
