
import { Crown, ShieldCheck, UserRound } from "lucide-react";
import type { ProjectTeamMember } from "../types/project-details";

type Props = {
  member: ProjectTeamMember;
};

export default function TeamMemberCard({ member }: Props) {
  const roleConfig = {
    owner: {
      label: "Owner",
      icon: Crown,
      className: "bg-amber-50 text-amber-700 border-amber-100",
    },
    admin: {
      label: "Admin",
      icon: ShieldCheck,
      className: "bg-blue-50 text-blue-700 border-blue-100",
    },
    member: {
      label: "Member",
      icon: UserRound,
      className: "bg-gray-100 text-gray-600 border-gray-200",
    },
  };

  const role = roleConfig[member.role] ?? roleConfig.member;
  const Icon = role.icon;

  const initials = member.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 transition hover:border-violet-200 hover:shadow-sm">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
        {initials || "U"}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-gray-900">
          {member.name}
        </p>
        <p className="truncate text-xs text-gray-400">
          {member.email}
        </p>
      </div>

      <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${role.className}`}>
        <Icon size={13} />
        {role.label}
      </span>
    </div>
  );
}
