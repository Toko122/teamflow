
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  FolderKanban,
  MoreHorizontal,
  Building2,
  UserPlus,
  Trash2,
  Loader2,
} from "lucide-react";

import type {
  Project,
  ProjectView,
} from "@/app/features/dashboard/page/projects/types/project";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type ProjectCardProps = {
  project: Project;
  view: ProjectView;
  canManageMembers: boolean;
  isOwner: boolean;
  onAddUser: (project: Project) => void;
  onDeleteProject: (projectId: string) => Promise<void>;
};

export default function ProjectCard({
  project,
  view,
  canManageMembers,
  isOwner,
  onAddUser,
  onDeleteProject,
}: ProjectCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const projectUrl = `/features/dashboard/page/projects/${project.id}`;

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await onDeleteProject(project.id);
      setDeleteDialogOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div
        className={`group relative rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg ${
          view === "list"
            ? "flex flex-col gap-5 sm:flex-row sm:items-center"
            : ""
        }`}
      >
        {/* Top section */}
        <div className="flex items-start justify-between">
          <Link
            href={projectUrl}
            aria-label={`Open ${project.name}`}
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600 transition hover:bg-violet-600 hover:text-white"
          >
            <FolderKanban size={23} />
          </Link>

          {/* Dropdown menu */}
          <DropdownMenu>
           <DropdownMenuTrigger
  aria-label={`More options for ${project.name}`}
  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
>
  <MoreHorizontal className="cursor-pointer" size={20} />
</DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-52">
              {canManageMembers && (
  <DropdownMenuItem
    onClick={() => onAddUser(project)}
    className="cursor-pointer gap-2"
  >
     <Link href='/features/dashboard/page/invitation' className="w-full flex gap-2">
       <UserPlus size={16} />
    Add user
     </Link>
  </DropdownMenuItem>
)}

{isOwner && (
  <>
    {canManageMembers && <DropdownMenuSeparator />}

    <DropdownMenuItem
      onClick={() => setDeleteDialogOpen(true)}
      className="cursor-pointer gap-2 text-red-600"
    >
      <Trash2 size={16} className="text-red-600" />
      Delete project
    </DropdownMenuItem>
  </>
)}

              {!canManageMembers && !isOwner && (
                <DropdownMenuItem disabled>
                  No available actions
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Project information */}
        <Link
          href={projectUrl}
          className={`block ${view === "list" ? "flex-1" : ""}`}
        >
          <div className="mt-4">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-700">
              <Building2 size={13} className="shrink-0" />

              <span className="truncate">
                {project.organization_name || "Unknown organization"}
              </span>
            </span>
          </div>

          <h3 className="mt-3 text-base font-bold text-gray-900 transition group-hover:text-violet-700">
            {project.name}
          </h3>

          <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
            {project.description || "No description provided."}
          </p>
        </Link>
      </div>

      {/* Delete confirmation */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!deleting) setDeleteDialogOpen(open);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete this project?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{project.name}</strong>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel className='cursor-pointer' disabled={deleting}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={deleting}
              className="bg-red-600 cursor-pointer hover:bg-red-700"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete project"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
