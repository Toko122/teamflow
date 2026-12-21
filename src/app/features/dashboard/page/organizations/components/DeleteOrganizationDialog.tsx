
"use client";

import { ModalFrame } from "@/components/modal-frame";

import {
  AlertTriangle,
  Building2,
  Loader2,
  Trash2,
  X,
} from "lucide-react";

type DeleteOrganizationDialogProps = {
  open: boolean;
  organizationName: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteOrganizationDialog({
  open,
  organizationName,
  loading = false,
  onClose,
  onConfirm,
}: DeleteOrganizationDialogProps) {
  if (!open) return null;

  return (
    <ModalFrame label="Delete organization" onClose={onClose} closeDisabled={loading} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="my-auto relative w-full max-w-md animate-in fade-in zoom-in-95 duration-200 rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl">

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          disabled={loading}
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={19} />
        </button>

        {/* Icon */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Trash2 size={25} />
        </div>

        {/* Content */}
        <div className="mt-5">
          <h2 className="text-xl font-semibold tracking-tight text-gray-900">
            Delete organization?
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Are you sure you want to delete this organization?
            This action cannot be undone.
          </p>
        </div>

        {/* Organization */}
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
            <Building2 size={20} />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Organization
            </p>

            <p className="mt-0.5 truncate text-sm font-semibold text-gray-900">
              {organizationName}
            </p>
          </div>
        </div>

        {/* Warning */}
        <div className="mt-4 flex gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <p className="text-xs leading-5 text-amber-800">
            Deleting this organization is permanent. Make sure
            you no longer need this organization before continuing.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="cursor-pointer rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-red-200 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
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
      </div>
    </ModalFrame>
  );
}
