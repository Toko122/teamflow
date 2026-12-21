
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FolderKanban,
  FolderPlus,
  LayoutGrid,
  List,
  Search,
  Users,
  BriefcaseBusiness,
  ArrowDownWideNarrow,
} from "lucide-react";

import ProjectsHeader from "@/app/features/dashboard/page/projects/components/ProjectsHeader";
import ProjectsStats from "@/app/features/dashboard/page/projects/components/ProjectsStats";
import ProjectsToolbar from "@/app/features/dashboard/page/projects/components/ProjectsToolbar";
import ProjectCard from "@/app/features/dashboard/page/projects/components/ProjectCard";
import CreateProjectModal from "@/app/features/dashboard/page/projects/components/CreateProjectModal";

import type {
  Project,
  TeamMember,
  ProjectView,
  CreateProjectData,
  OrganizationOption,
} from "@/app/features/dashboard/page/projects/types/project";

import axios from "@/lib/axios";
import { isAxiosError } from "axios";

type ProjectFilter = "all" | "owned" | "shared";
type ProjectSort = "newest" | "oldest" | "name-asc" | "name-desc";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [members] = useState<TeamMember[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationOption[]>([]);

  const [search, setSearch] = useState("");
  const [view, setView] = useState<ProjectView>("grid");
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [sort, setSort] = useState<ProjectSort>("newest");

  const [modalOpen, setModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [loading, setLoading] = useState(true);

  // Fetch projects and organizations
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [projectsRes, organizationsRes] = await Promise.all([
        axios.get("/features/dashboard/page/projects/api/getProjects"),
        axios.get(
          "/features/dashboard/page/organizations/api/createOrganization"
        ),
      ]);

      const projectsData = projectsRes.data.projects;
      const organizationsData = organizationsRes.data.organizations;

      setProjects(Array.isArray(projectsData) ? projectsData : []);
      setOrganizations(
        Array.isArray(organizationsData) ? organizationsData : []
      );
    } catch (error) {
      console.error("Error fetching projects and organizations:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Project categories
  const ownedProjects = useMemo(
    () => projects.filter((project) => project.is_owner),
    [projects]
  );

  const sharedProjects = useMemo(
    () => projects.filter((project) => !project.is_owner),
    [projects]
  );

  // Counts for filter tabs
  const counts = {
    all: projects.length,
    owned: ownedProjects.length,
    shared: sharedProjects.length,
  };

  // Search, filter and sorting
  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = [...projects];

    if (filter === "owned") {
      result = result.filter((project) => project.is_owner);
    }

    if (filter === "shared") {
      result = result.filter((project) => !project.is_owner);
    }

    if (query) {
      result = result.filter((project) => {
        return (
          project.name.toLowerCase().includes(query) ||
          (project.description ?? "").toLowerCase().includes(query) ||
          (project.organization_name ?? "").toLowerCase().includes(query)
        );
      });
    }

    result.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return (
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
          );

        case "name-asc":
          return a.name.localeCompare(b.name);

        case "name-desc":
          return b.name.localeCompare(a.name);

        case "newest":
        default:
          return (
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
          );
      }
    });

    return result;
  }, [projects, filter, search, sort]);

  // Create project modal
  const openCreateModal = () => setModalOpen(true);
  const closeCreateModal = () => setModalOpen(false);

  const handleCreateProject = async (data: CreateProjectData) => {
  try {
    console.log("CREATE PROJECT DATA:", data);

    const response = await axios.post(
      "/features/dashboard/page/projects/api/createProject",
      data
    );

    console.log("CREATE PROJECT RESPONSE:", response.data);

    await fetchData();
    closeCreateModal();
  } catch (error) {
    if (isAxiosError(error)) {
      console.error("CREATE PROJECT ERROR:", error.response?.data);
      console.error("HTTP STATUS:", error.response?.status);
    } else {
      console.error("CREATE PROJECT ERROR:", error);
    }
  }
};

  // Open invite modal
  const handleAddUser = (project: Project) => {
    setSelectedProject(project);
    setInviteModalOpen(true);
  };

  const closeInviteModal = () => {
    setInviteModalOpen(false);
    setSelectedProject(null);
  };

  // Delete project
  const handleDeleteProject = async (projectId: string) => {
    try {
      await axios.delete(
        `/features/dashboard/page/projects/api/${projectId}`
      );

      setProjects((prev) =>
        prev.filter((project) => project.id !== projectId)
      );
    } catch (error) {
      console.error("Error deleting project:", error);
      throw error;
    }
  };

  const filters: {
    id: ProjectFilter;
    label: string;
    icon: typeof FolderKanban;
    count: number;
  }[] = [
    {
      id: "all",
      label: "All Projects",
      icon: FolderKanban,
      count: counts.all,
    },
    {
      id: "owned",
      label: "My Projects",
      icon: BriefcaseBusiness,
      count: counts.owned,
    },
    {
      id: "shared",
      label: "Shared with Me",
      icon: Users,
      count: counts.shared,
    },
  ];

  const currentTitle =
    filter === "owned"
      ? "My Projects"
      : filter === "shared"
        ? "Shared with Me"
        : "All Projects";

  const currentDescription =
    filter === "owned"
      ? "Projects that you created and own."
      : filter === "shared"
        ? "Projects that other people have shared with you."
        : "Manage and organize all your projects in one place.";

  return (
    <div className="min-h-screen bg-[#F8F9FC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1500px] space-y-7 p-4 sm:p-6 lg:p-8">

        {/* Header */}
        <ProjectsHeader onCreateClick={openCreateModal} />

        {/* Statistics */}
        <ProjectsStats totalProjects={projects.length} />

        {/* Project Categories */}
        <div className="rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {filters.map((item) => {
              const Icon = item.icon;
              const active = filter === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl px-4 py-4 text-left transition ${
                    active
                      ? "bg-violet-50 text-violet-700 ring-1 ring-violet-200"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        active
                          ? "bg-violet-100 text-violet-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <Icon size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {item.count} projects
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? "bg-violet-100 text-violet-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Toolbar */}
        <ProjectsToolbar
          search={search}
          onSearchChange={setSearch}
          view={view}
          onViewChange={setView}
        />

        {/* Section heading and sorting */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {currentTitle}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {currentDescription}
            </p>

            <p className="mt-2 text-xs text-gray-400">
              Showing {filteredProjects.length} of {counts[filter]} projects
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ArrowDownWideNarrow
              size={17}
              className="text-gray-400"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as ProjectSort)}
              className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>

        {/* Projects */}
        {loading ? (
          <div
            className={
              view === "grid"
                ? "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
                : "flex flex-col gap-3"
            }
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-48 animate-pulse rounded-2xl border border-gray-200 bg-white"
              />
            ))}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div
            className={
              view === "grid"
                ? "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
                : "flex flex-col gap-3"
            }
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                view={view}
                canManageMembers={project.can_manage_members}
                isOwner={project.is_owner}
                onAddUser={handleAddUser}
                onDeleteProject={handleDeleteProject}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              {filter === "shared" ? (
                <Users size={25} />
              ) : search ? (
                <Search size={25} />
              ) : (
                <FolderKanban size={25} />
              )}
            </div>

            <h3 className="mt-4 font-semibold text-gray-900">
              {search
                ? "No matching projects"
                : filter === "shared"
                  ? "No shared projects yet"
                  : filter === "owned"
                    ? "You haven't created any projects"
                    : "No projects found"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              {search
                ? "Try another search term or change your filters."
                : filter === "shared"
                  ? "When someone invites you to a project and you accept, it will appear here."
                  : filter === "owned"
                    ? "Create your first project and start working with your team."
                    : "Create your first project to get started."}
            </p>

            {filter !== "shared" && !search && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
              >
                <FolderPlus size={17} />
                Create Project
              </button>
            )}

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Create Project Modal */}
        <CreateProjectModal
          isOpen={modalOpen}
          organizations={organizations}
          onClose={closeCreateModal}
          members={members}
          onSubmit={handleCreateProject}
        />

        {/* Invite User Modal */}
        {inviteModalOpen && selectedProject && (
          <div>
            {/* აქ ჩასვი შენი InviteForm ან InviteModal */}
          </div>
        )}
      </div>
    </div>
  );
}
