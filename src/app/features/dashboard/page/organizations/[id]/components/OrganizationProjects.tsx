
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Plus,
  Search,
} from "lucide-react";

import type { Project } from "../types/organization";

import OrganizationProjectCard from "./OrganizationProjectCard";
import OrganizationEmptyState from "./OrganizationEmptyState";

type Props = {
  projects: Project[];
};

export default function OrganizationProjects({
  projects,
}: Props) {
  const [search, setSearch] = useState("");

  const filteredProjects = useMemo(() => {
    return projects.filter((project) =>
      `${project.name} ${project.description || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [projects, search]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Projects
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            All projects belonging to this organization.
          </p>
        </div>

        <Link
          href="/features/dashboard/page/projects"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <Plus size={18} />
          Create Project
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
          />
        </div>

        <div className="flex h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-500">
          <FolderKanban size={17} />
          {filteredProjects.length} of {projects.length} projects
        </div>
      </div>

      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <OrganizationProjectCard
              key={project.id}
              project={project}
              index={index}
            />
          ))}
        </div>
      ) : (
        <OrganizationEmptyState
          isSearching={search.trim().length > 0}
        />
      )}
    </section>
  );
}
