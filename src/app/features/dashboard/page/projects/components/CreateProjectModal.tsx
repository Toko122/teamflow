
"use client";

import { ModalFrame } from "@/components/modal-frame";

import { useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  X,
  FolderKanban,
  Check,
  Building2,
  ChevronDown,
  CalendarDays,
} from "lucide-react";

import type {
  TeamMember,
  CreateProjectData,
  OrganizationOption,
} from "@/app/features/dashboard/page/projects/types/project";

type CreateProjectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  members: TeamMember[];
  organizations: OrganizationOption[];
  onSubmit: (data: CreateProjectData) => void;
};

export default function CreateProjectModal({
  isOpen,
  onClose,
  members,
  organizations,
  onSubmit,
}: CreateProjectModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [memberSearch, setMemberSearch] = useState("");
  const [searchResults, setSearchResults] = useState<TeamMember[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [dateError, setDateError] = useState("");

 

useEffect(() => {
  const email = memberSearch.trim();

  if (!organizationId || email.length < 2) {
    setSearchResults([]);
    setSearchError("");
    setIsSearching(false);
    return;
  }

  const controller = new AbortController();

  const searchMembers = async () => {
    try {
      setIsSearching(true);
      setSearchError("");

      const params = new URLSearchParams({
        email,
        organizationId,
      });

      const response = await fetch(
        `/features/dashboard/page/projects/api/search-member?${params.toString()}`,
        { signal: controller.signal }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to search members");
      }

      setSearchResults(data.members || []);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      console.error("SEARCH MEMBERS ERROR:", error);
      setSearchError(
        error instanceof Error ? error.message : "Search failed"
      );
      setSearchResults([]);
    } finally {
      if (!controller.signal.aborted) {
        setIsSearching(false);
      }
    }
  };

  const timeout = setTimeout(searchMembers, 300);

  return () => {
    clearTimeout(timeout);
    controller.abort();
  };
}, [memberSearch, organizationId]);

  if (!isOpen) return null;

  const filteredMembers = searchResults;

  const toggleMember = (memberId: string) => {
    setSelectedUserIds((current) =>
      current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId]
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDateError("");

    if (!name.trim() || !organizationId) return;

    if (startDate && endDate && endDate < startDate) {
      setDateError(
        "End date cannot be earlier than the start date."
      );
      return;
    }

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      memberIds: selectedUserIds,
      organizationId,
      startDate: startDate || null,
      endDate: endDate || null,
    });
  };

  return (
    <ModalFrame label="Create project" onClose={onClose} closeDisabled={false} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="my-auto my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7">

        {/* Header */}

        <div className="flex items-start justify-between">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <FolderKanban size={22} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Create a new project
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Give your project a name, timeline and team.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">

          {/* Project Name */}

          <div>
            <label
              htmlFor="project-name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Project name <span className="text-red-500">*</span>
            </label>

            <input
              id="project-name"
              autoFocus
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter project name"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
            />
          </div>

          {/* Description */}

          <div>
            <label
              htmlFor="project-description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Description
            </label>

            <textarea
              id="project-description"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about?"
              className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {description.length}/1000
            </p>
          </div>

          {/* Project Timeline */}

          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays size={17} className="text-violet-600" />

              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Project timeline
                </h3>

                <p className="mt-0.5 text-xs text-gray-500">
                  Set the project start and deadline.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* Start Date */}

              <div>
                <label
                  htmlFor="project-start-date"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Start date
                </label>

                <input
                  id="project-start-date"
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setDateError("");
                  }}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
                />
              </div>

              {/* End Date / Deadline */}

              <div>
                <label
                  htmlFor="project-end-date"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Deadline
                </label>

                <input
                  id="project-end-date"
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setDateError("");
                  }}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
                />
              </div>
            </div>

            {dateError && (
              <p className="mt-3 text-xs font-medium text-red-600">
                {dateError}
              </p>
            )}

            <p className="mt-3 text-xs text-gray-400">
              You can leave these fields empty and set the dates later.
            </p>
          </div>

          {/* Organization Selection */}

          <div>
            <label
              htmlFor="project-organization"
              className="mb-2 block text-sm font-semibold text-gray-800"
            >
              Organization <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <Building2
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                id="project-organization"
                required
                value={organizationId}
                onChange={(e) => {
  setOrganizationId(e.target.value);

  // Clear previously selected users
  setSelectedUserIds([]);

  // Clear previous search results
  setSearchResults([]);
  setMemberSearch("");
  setSearchError("");
}}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-10 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
              >
                <option value="">Select organization</option>

                {organizations.map((organization) => (
                  <option
                    key={organization.id}
                    value={organization.id}
                  >
                    {organization.name} — {organization.id.slice(0, 8)}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={17}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

             {!organizationId && (
  <p className="mb-2 text-xs text-amber-600">
    Select an organization first to search its members.
  </p>
)}

            {organizations.length === 0 && (
              <p className="mt-2 text-xs text-red-500">
                You don&apos;t have any organizations available.
              </p>
            )}
          </div>

          {/* Team Members */}

          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <label className="text-sm font-semibold text-gray-800">
                  Team Members
                </label>

                <p className="mt-1 text-xs text-gray-400">
                  Select people who will work on this project.
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                {selectedUserIds.length} selected
              </span>
            </div>

            <div className="relative mb-3">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search by email..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
              />
            </div>

            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {isSearching ? (
                <p className="py-5 text-center text-sm text-gray-500">
                  Searching members...
                </p>
              ) : searchError ? (
                <p className="py-5 text-center text-sm text-red-500">
                  {searchError}
                </p>
              ) : filteredMembers.length > 0 ? (
                filteredMembers.map((member) => {
                  const isSelected = selectedUserIds.includes(member.id);

                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => toggleMember(member.id)}
                      aria-pressed={isSelected}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                        isSelected
                          ? "border-violet-300 bg-violet-50"
                          : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                        {member.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {member.name}
                        </p>

                        <p className="truncate text-xs text-gray-400">
                          {member.email}
                        </p>
                      </div>

                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isSelected
                            ? "border-violet-600 bg-violet-600 text-white"
                            : "border-gray-300 bg-white text-transparent"
                        }`}
                      >
                        <Check size={13} />
                      </div>
                    </button>
                  );
                })
              ) : memberSearch.trim().length < 2 ? (
                <p className="py-5 text-center text-sm text-gray-400">
                  Enter at least 2 characters of an email.
                </p>
              ) : (
                <p className="py-5 text-center text-sm text-gray-500">
                  No matching members found.
                </p>
              )}
            </div>

            <p className="mt-2 text-xs text-gray-400">
              The project creator will also be included automatically.
            </p>
          </div>

          {/* Actions */}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!name.trim() || !organizationId}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={17} />
              Create Project
            </button>
          </div>

        </form>
      </div>
    </ModalFrame>
  );
}
