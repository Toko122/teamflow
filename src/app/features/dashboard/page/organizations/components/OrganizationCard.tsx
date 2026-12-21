
"use client";

import {
  Building2,
  CalendarDays,
  ChevronRight,
  Crown,
  ShieldCheck,
  UserRound,
  Trash2,
  Loader2,
} from "lucide-react";

import type { Organization } from "../types/organization";
import Link from "next/link";

type OrganizationCardProps = {
  organization: Organization;
  onClick?: (organization: Organization) => void;
  onDelete?: (organization: Organization) => void;
  deleting?: boolean;
};

export default function OrganizationCard({
  organization,
  onClick,
  onDelete,
  deleting = false,
}: OrganizationCardProps) {
  const roleConfig = {
    owner: {
      label: "Owner",
      icon: Crown,
      className: "bg-amber-50 text-amber-700",
    },
    admin: {
      label: "Admin",
      icon: ShieldCheck,
      className: "bg-violet-50 text-violet-700",
    },
    member: {
      label: "Member",
      icon: UserRound,
      className: "bg-blue-50 text-blue-700",
    },
  };

  const role = roleConfig[organization.role];
  const RoleIcon = role.icon;

  const isOwner = organization.role === "owner";

  return (
    <div className="group w-full rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/50">

      <Link
        href={`/features/dashboard/page/organizations/${organization.id}`}
        onClick={() => onClick?.(organization)}
        className="block"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-100">
            <Building2 size={23} />
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${role.className}`}
          >
            <RoleIcon size={13} />
            {role.label}
          </span>
        </div>

        <h3 className="mt-5 truncate text-lg font-semibold text-gray-900">
          {organization.name}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
          {organization.description || "No description provided."}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <CalendarDays size={14} />
            <span>
              {new Date(organization.created_at).toLocaleDateString()}
            </span>
          </div>

          <span className="flex items-center gap-1 text-sm font-medium text-violet-600 transition group-hover:gap-2">
            Open
            <ChevronRight size={16} />
          </span>
        </div>
      </Link>

      {isOwner && (
        <div className="mt-3 border-t border-gray-100 pt-3">
          <button
            type="button"
            disabled={deleting}
            onClick={() => onDelete?.(organization)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete Organization
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
