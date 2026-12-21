
import { Users, Search } from "lucide-react";
import { useMemo, useState } from "react";

import type { ProjectTeamMember } from "../types/project-details";
import TeamMemberCard from "./TeamMemberCard";

type Props = {
  members: ProjectTeamMember[];
};

export default function ProjectTeam({ members }: Props) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        filter === "all" || member.role === filter;

      return matchesSearch && matchesRole;
    });
  }, [members, search, filter]);

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Users className="text-violet-600" size={20} />
            <h2 className="text-lg font-bold text-gray-900">
              Project Team
            </h2>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
              {members.length}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-400">
            People currently working on this project.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search team members..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {[
          { value: "all", label: "All members" },
          { value: "owner", label: "Owners" },
          { value: "admin", label: "Admins" },
          { value: "member", label: "Members" },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
              filter === item.value
                ? "bg-violet-600 text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {filteredMembers.length > 0 ? (
          filteredMembers.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 py-10 text-center">
            <Users className="mx-auto text-gray-300" size={28} />
            <p className="mt-3 text-sm font-medium text-gray-600">
              No members found
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Try another search or filter.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
