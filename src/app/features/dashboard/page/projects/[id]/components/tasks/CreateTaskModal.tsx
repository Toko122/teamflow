
"use client";

import { ModalFrame } from "@/components/modal-frame";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";

import type {
  CreateTaskInput,
  TaskPriority,
} from "./../../types/task";

type Member = {
  id: string;
  name: string;
  email: string;
};

type Props = {
  open: boolean;
  members: Member[];
  loading: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTaskInput) => Promise<boolean>;
};

export default function CreateTaskModal({
  open,
  members,
  loading,
  onClose,
  onSubmit,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [formError, setFormError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");

    if (!title.trim()) {
      setFormError("Task title is required.");
      return;
    }

    const success = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      assignedTo: assignedTo || null,
      dueDate: dueDate || null,
    });

    if (success) {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setAssignedTo("");
      setDueDate("");
      onClose();
    }
  };

  return (
    <ModalFrame label="Create task" onClose={onClose} closeDisabled={loading} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-950/50 p-4 backdrop-blur-sm" closeOnBackdrop={false}>
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#17191f]">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Create new task
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Add a task to this project.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-white/10"
          >
            <X size={20} aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label htmlFor="CreateTaskModal-title" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Task title *
            </label>

            <input id="CreateTaskModal-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Create authentication page"
              maxLength={200}
              autoFocus
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-white/10 dark:bg-[#20232b] dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="CreateTaskModal-description" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>

            <textarea id="CreateTaskModal-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what needs to be done..."
              rows={4}
              className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-white/10 dark:bg-[#20232b] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="CreateTaskModal-priority" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Priority
              </label>

              <select id="CreateTaskModal-priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as TaskPriority)
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#20232b] dark:text-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label htmlFor="CreateTaskModal-assignee" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Assign to
              </label>

              <select id="CreateTaskModal-assignee"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#20232b] dark:text-white"
              >
                <option value="">Unassigned</option>

                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="CreateTaskModal-due-date" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Due date
            </label>

            <input id="CreateTaskModal-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#20232b] dark:text-white"
            />
          </div>

          {formError && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Create task
            </button>
          </div>
        </form>
      </div>
    </ModalFrame>
  );
}
