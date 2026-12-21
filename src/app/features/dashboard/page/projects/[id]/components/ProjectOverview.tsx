
import { Users, ShieldCheck, Crown } from "lucide-react";
import type { ProjectTeamMember } from "../types/project-details";

type Props = {
  members: ProjectTeamMember[];
};

export default function ProjectOverview({ members }: Props) {
  const ownerCount = members.filter((m) => m.role === "owner").length;
  const adminCount = members.filter((m) => m.role === "admin").length;
  const memberCount = members.filter((m) => m.role === "member").length;

  const total = members.length || 1;

  const roles = [
    {
      label: "Owners",
      count: ownerCount,
      icon: Crown,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
    {
      label: "Admins",
      count: adminCount,
      icon: ShieldCheck,
      color: "bg-blue-500",
      textColor: "text-blue-600",
    },
    {
      label: "Members",
      count: memberCount,
      icon: Users,
      color: "bg-violet-500",
      textColor: "text-violet-600",
    },
  ];

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-gray-900">
        Team Overview
      </h2>

      <p className="mt-1 text-sm text-gray-400">
        Distribution of project roles.
      </p>

      <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-gray-100">
        {roles.map((role) => (
          <div
            key={role.label}
            className={`${role.color} transition-all`}
            style={{
              width: `${(role.count / total) * 100}%`,
            }}
          />
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {roles.map((role) => {
          const Icon = role.icon;

          return (
            <div
              key={role.label}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Icon size={17} className={role.textColor} />
                <span className="text-sm font-medium text-gray-600">
                  {role.label}
                </span>
              </div>

              <span className="text-sm font-bold text-gray-900">
                {role.count}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
