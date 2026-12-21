
"use client";

import { ModalFrame } from "@/components/modal-frame";

import { useState, type FormEvent } from "react";
import { Building2, X } from "lucide-react";

import type { CreateOrganizationData } from "../types/organization";

type CreateOrganizationModalProps = {
  onClose: () => void;
  onSubmit: (data: CreateOrganizationData) => void | Promise<void>;
};

export default function CreateOrganizationModal({
  onClose,
  onSubmit,
}: CreateOrganizationModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) return;

    try {
      setLoading(true);

      await onSubmit({
        name: name.trim(),
        description: description.trim(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalFrame label="Create organization" onClose={onClose} closeDisabled={loading} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-100 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Create Organization
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Set up a workspace for your team.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            disabled={loading}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label
              htmlFor="organization-name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Organization name
            </label>

            <input
              id="organization-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Development Team"
              maxLength={120}
              required
              autoFocus
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div>
            <label
              htmlFor="organization-description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Description
              <span className="ml-1 font-normal text-gray-400">
                (Optional)
              </span>
            </label>

            <textarea
              id="organization-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this organization about?"
              rows={4}
              className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl cursor-pointer border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!name.trim() || loading}
              className="rounded-xl cursor-pointer bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Organization"}
            </button>
          </div>
        </form>
      </div>
    </ModalFrame>
  );
}
