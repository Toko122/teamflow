
"use client";

import { ModalFrame } from "@/components/modal-frame";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, Pencil, X } from "lucide-react";

import type {
  Task,
  TaskPriority,
} from "../../types/task";

import type {
  ProjectTeamMember,
} from "../../types/project-details";

type Props = {
  open: boolean;
  task: Task | null;
  members: ProjectTeamMember[];
  loading: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    priority: TaskPriority;
    assignedTo: string | null;
    dueDate: string | null;
  }) => Promise<boolean>;
};

export default function EditTaskModal({
  open,
  task,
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

  useEffect(() => {
    if (!open || !task) return;

    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority);
    setAssignedTo(task.assigned_to || "");
    setDueDate(task.due_date?.slice(0, 10) || "");
  }, [open, task]);

  if (!open || !task) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) return;

    const success = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      assignedTo: assignedTo || null,
      dueDate: dueDate || null,
    });

    if (success) onClose();
  };

  return (
    <ModalFrame label="Edit task" onClose={onClose} closeDisabled={loading} className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="my-auto my-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#1b1e25]">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <Pencil size={21} />
            </div>

            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              Edit task
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update task details, assignee and deadline.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X size={20} aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="EditTaskModal-title" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Task title
            </label>

            <input id="EditTaskModal-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
              placeholder="Enter task title"
            />
          </div>

          <div>
            <label htmlFor="EditTaskModal-description" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>

            <textarea id="EditTaskModal-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
              placeholder="Describe this task..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="EditTaskModal-priority" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Priority
              </label>

              <select id="EditTaskModal-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TaskPriority)
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#242832] dark:text-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label htmlFor="EditTaskModal-due-date" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Due date
              </label>

              <div className="relative">
                <CalendarDays
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input id="EditTaskModal-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="EditTaskModal-assignee" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Assigned to
            </label>

            <select id="EditTaskModal-assignee"
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#242832] dark:text-white"
            >
              <option value="">Unassigned</option>

              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </ModalFrame>
  );
}
