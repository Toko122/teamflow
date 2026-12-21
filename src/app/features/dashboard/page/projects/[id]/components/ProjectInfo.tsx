
import { Building2, CalendarDays, Crown, FolderKanban, Mail } from "lucide-react";
import type { ProjectDetails } from "../types/project-details";

type Props = {
  project: ProjectDetails;
};

export default function ProjectInfo({ project }: Props) {
  const details = [
    {
      label: "Project name",
      value: project.name,
      icon: FolderKanban,
    },
    {
      label: "Organization",
      value: project.organization_name,
      icon: Building2,
    },
    {
      label: "Project owner",
      value: project.owner_name,
      icon: Crown,
    },
    {
      label: "Owner email",
      value: project.owner_email,
      icon: Mail,
    },
    {
      label: "Created",
      value: new Date(project.created_at).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      icon: CalendarDays,
    },
  ];

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-gray-900">
        Project Information
      </h2>

      <p className="mt-1 text-sm text-gray-400">
        General information about this project.
      </p>

      <div className="mt-5 space-y-4">
        {details.map((detail) => {
          const Icon = detail.icon;

          return (
            <div
              key={detail.label}
              className="flex items-start gap-3 border-b border-gray-50 pb-4 last:border-0 last:pb-0"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                <Icon size={17} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-400">
                  {detail.label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                  {detail.value || "—"}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl bg-violet-50 p-4">
        <p className="text-xs font-semibold text-violet-700">
          Project description
        </p>
        <p className="mt-2 text-sm leading-6 text-violet-900/75">
          {project.description || "No description has been added yet."}
        </p>
      </div>
    </section>
  );
}
