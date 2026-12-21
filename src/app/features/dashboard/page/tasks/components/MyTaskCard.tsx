"use client";

import { ModalFrame } from "@/components/modal-frame";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  UserRound,
  ArrowUpRight,
  Flag,
  Play,
  Send,
  RotateCcw,
  Loader2,
  CheckCircle2,
  X,
  FileText,
  MessageSquare,
} from "lucide-react";

import type {
  MyTask,
  TaskStatus,
} from "../types/task";

import {
  formatTaskDate,
  getElapsedTime,
  getTimeRemaining,
  priorityConfig,
} from "@/lib/task-utils";

import { Button } from "@/components/ui/button";
import TaskStatusBadge from "./TaskStatusBadge";

type Props = {
  task: MyTask;
  onStatusChange: (
    task: MyTask,
    status: TaskStatus,
    submissionDescription?: string
  ) => Promise<boolean>;
  updating: boolean;
  anotherTaskUpdating: boolean;
};

export default function MyTaskCard({
  task,
  onStatusChange,
  updating,
  anotherTaskUpdating,
}: Props) {
  const [isSubmitModalOpen, setIsSubmitModalOpen] =
    useState(false);

  const [submissionDescription, setSubmissionDescription] =
    useState("");

  const [validationError, setValidationError] =
    useState<string | null>(null);

  const priority = priorityConfig[task.priority];
  const deadline = getTimeRemaining(task.due_date);

  const getStatusAction = () => {
    switch (task.status) {
      case "backlog":
      case "todo":
        return {
          label: "Start Task",
          nextStatus: "in_progress" as TaskStatus,
          icon: Play,
          className:
            "bg-violet-600 text-white hover:bg-violet-700",
        };

      case "in_progress":
        return {
          label: "Submit for Review",
          nextStatus: "in_review" as TaskStatus,
          icon: Send,
          className:
            "bg-blue-600 text-white hover:bg-blue-700",
        };

      case "changes_requested":
        return {
          label: "Continue Working",
          nextStatus: "in_progress" as TaskStatus,
          icon: RotateCcw,
          className:
            "bg-amber-500 text-white hover:bg-amber-600",
        };

      default:
        return null;
    }
  };

  const statusAction = getStatusAction();

  const handleStatusChange = async () => {
    if (!statusAction || updating || anotherTaskUpdating) {
      return;
    }

    // Submit for Review-ისას ჯერ აღწერის Modal გავხსნათ.
    if (task.status === "in_progress") {
      setSubmissionDescription("");
      setValidationError(null);
      setIsSubmitModalOpen(true);
      return;
    }

    await onStatusChange(task, statusAction.nextStatus);
  };

  const handleSubmitForReview = async () => {
    const description = submissionDescription.trim();

    if (!description) {
      setValidationError(
        "Please describe the work you completed."
      );
      return;
    }

    if (description.length < 10) {
      setValidationError(
        "Please provide at least 10 characters."
      );
      return;
    }

    if (description.length > 5000) {
      setValidationError(
        "Description cannot exceed 5000 characters."
      );
      return;
    }

    setValidationError(null);

    const success = await onStatusChange(
      task,
      "in_review",
      description
    );

    if (success) {
      setIsSubmitModalOpen(false);
      setSubmissionDescription("");
    }
  };

  return (
    <>
      <article className="group rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-violet-200 hover:shadow-md sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <TaskStatusBadge status={task.status} />

                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${priority.className}`}
                >
                  <Flag className="h-3 w-3" />
                  {priority.label}
                </span>
              </div>

              <h3 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-violet-700">
                {task.title}
              </h3>
            </div>

            <Link
              href={`/features/dashboard/page/projects/${task.project_id}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
            >
              Open project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
            {task.description?.trim() ||
              "No description provided."}
          </p>


{task.status === "changes_requested" && (
  <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50/70">
    <div className="flex items-center gap-2 border-b border-amber-200 px-4 py-3">
      <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
        <MessageSquare className="h-4 w-4" />
      </div>

      <div>
        <h4 className="text-sm font-semibold text-amber-900">
          Changes Requested
        </h4>

        <p className="text-xs text-amber-700">
          The reviewer provided feedback on your submission.
        </p>
      </div>
    </div>

    <div className="space-y-3 p-4">
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
          Reviewer Feedback
        </p>

        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">
          {task.review_comment ||
            "No feedback comment available."}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200 pt-3">
        <div className="flex items-center gap-2 text-xs text-amber-800">
          <UserRound className="h-3.5 w-3.5" />

          <span>
            {task.review_reviewer_name || "Project reviewer"}
          </span>
        </div>

        {task.review_created_at && (
          <span className="text-xs text-amber-700">
            {formatTaskDate(task.review_created_at)}
          </span>
        )}
      </div>
    </div>
  </div>
)}


          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-slate-100 pt-4 text-xs">
            <div className="flex items-center gap-2 text-slate-500">
              <CalendarDays className="h-4 w-4 text-slate-400" />
              <span>
                Due: {formatTaskDate(task.due_date)}
              </span>
            </div>

            <div
              className={`flex items-center gap-2 font-medium ${deadline.className}`}
            >
              <Clock3 className="h-4 w-4" />

              {task.status === "done"
                ? "Completed"
                : deadline.label}
            </div>

            <div className="flex items-center gap-2 text-slate-500">
              <UserRound className="h-4 w-4 text-slate-400" />

              <span>
                {task.creator_name || "Unknown"} assigned this
              </span>
            </div>

            <div className="ml-auto text-slate-400">
              Created {getElapsedTime(task.created_at)}
            </div>
          </div>

          {statusAction && (
            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                {task.status === "in_progress"
                  ? "Finished working? Describe your work and submit it for review."
                  : task.status === "changes_requested"
                    ? "The reviewer requested changes. Continue working on this task."
                    : "Ready to work on this task? Start when you're ready."}
              </p>

              <Button
                type="button"
                onClick={handleStatusChange}
                disabled={updating || anotherTaskUpdating}
                className={`w-full gap-2 sm:w-auto ${statusAction.className}`}
              >
                {updating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <statusAction.icon className="h-4 w-4" />
                    {statusAction.label}
                  </>
                )}
              </Button>
            </div>
          )}

          {task.status === "in_review" && (
            <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-3 text-sm text-blue-700">
              <Clock3 className="h-4 w-4 shrink-0" />
              <span>
                Your task is waiting for review.
              </span>
            </div>
          )}

          {task.status === "done" && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                This task has been completed and approved.
              </span>
            </div>
          )}
        </div>
      </article>

      {/* Submit for Review Modal */}
      {isSubmitModalOpen && (
        <ModalFrame label="Submit task for review" onClose={() => setIsSubmitModalOpen(false)} closeDisabled={updating} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div
            className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <FileText className="h-5 w-5" />
                </div>

                <div>
                  <h2
                    id="submit-review-title"
                    className="text-lg font-semibold text-slate-900"
                  >
                    Submit task for review
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Describe the work you completed.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
                disabled={updating}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              <div className="mb-2">
                <label
                  htmlFor={`submission-${task.id}`}
                  className="text-sm font-medium text-slate-700"
                >
                  Work completed
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <p className="mt-1 text-xs text-slate-500">
                  Explain what you did, what you changed, and
                  anything the reviewer should know.
                </p>
              </div>

              <textarea
                id={`submission-${task.id}`}
                value={submissionDescription}
                onChange={(event) => {
                  setSubmissionDescription(event.target.value);
                  setValidationError(null);
                }}
                placeholder={
                  "Example:\n\n- Implemented the login and registration pages.\n- Added form validation.\n- Fixed authentication errors.\n- Tested the main user flow."
                }
                rows={7}
                maxLength={5000}
                disabled={updating}
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
              />

              <div className="mt-2 flex items-center justify-between">
                {validationError ? (
                  <p className="text-xs text-red-600">
                    {validationError}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">
                    Minimum 10 characters
                  </p>
                )}

                <span className="text-xs text-slate-400">
                  {submissionDescription.length}/5000
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={updating}
                onClick={() => setIsSubmitModalOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={handleSubmitForReview}
                disabled={
                  updating ||
                  !submissionDescription.trim()
                }
                className="gap-2 bg-blue-600 text-white hover:bg-blue-700"
              >
                {updating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit for Review
                  </>
                )}
              </Button>
            </div>
          </div>
        </ModalFrame>
      )}
    </>
  );
}