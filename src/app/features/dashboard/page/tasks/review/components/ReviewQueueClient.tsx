"use client";

import { useCallback, useEffect, useState } from "react";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock3,
  ClipboardCheck,
  FolderKanban,
  Loader2,
  MessageSquare,
  RefreshCw,
  UserRound,
  X,
  CalendarDays,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type ReviewTask = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  submission_description: string | null;
  priority: "low" | "medium" | "high" | "urgent";
  status: string;
  due_date: string | null;
  created_at: string;
  submitted_at: string | null;
  submission_created_at: string | null;
  project_name: string;
  organization_name: string | null;
  assignee_id: string | null;
  assignee_email: string | null;
  submitter_email: string | null;
  creator_name: string | null;
};

type Decision = "approved" | "changes_requested";

export default function ReviewQueueClient() {
  const [tasks, setTasks] = useState<ReviewTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        "/features/dashboard/page/tasks/review/api",
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load tasks");
      }

      setTasks(data.tasks ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleReview = async (
    task: ReviewTask,
    decision: Decision
  ) => {
    const comment = comments[task.id]?.trim() ?? "";

    if (decision === "changes_requested" && !comment) {
      setActionError("Please provide feedback before requesting changes.");
      return;
    }

    try {
      setProcessingId(task.id);
      setActionError(null);

      const response = await fetch(
        `/features/dashboard/page/tasks/review/api/${task.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            decision,
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to review task");
      }

      setTasks((previous) =>
        previous.filter((item) => item.id !== task.id)
      );

      setExpandedTaskId(null);

      setComments((previous) => {
        const next = { ...previous };
        delete next[task.id];
        return next;
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (value: string | null) => {
    if (!value) return "Not specified";

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  };

  const priorityClasses: Record<string, string> = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-blue-100 text-blue-700",
    high: "bg-orange-100 text-orange-700",
    urgent: "bg-red-100 text-red-700",
  };

  const projectCount = new Set(
    tasks.map((task) => task.project_id)
  ).size;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-6 w-6 text-primary" />

            <h1 className="text-2xl font-semibold tracking-tight">
              Task Reviews
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Review submitted tasks and provide feedback to your team.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={fetchTasks}
          disabled={loading}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-700">
              <Clock3 className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Waiting for review
              </p>

              <p className="text-2xl font-semibold">
                {tasks.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <FolderKanban className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Active projects
              </p>

              <p className="text-2xl font-semibold">
                {projectCount}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {actionError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto mb-2 h-7 w-7 text-red-600" />

          <p className="font-medium text-red-700">{error}</p>

          <Button
            variant="outline"
            className="mt-4"
            onClick={fetchTasks}
          >
            Try again
          </Button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

          <h2 className="font-semibold">All caught up!</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            There are no tasks waiting for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => {
            const isProcessing = processingId === task.id;
            const isExpanded = expandedTaskId === task.id;

            return (
              <Card key={task.id}>
                <CardContent className="space-y-5 p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="bg-blue-100 text-blue-700">
                          In Review
                        </Badge>

                        <Badge
                          className={
                            priorityClasses[task.priority] ??
                            priorityClasses.medium
                          }
                        >
                          {task.priority}
                        </Badge>
                      </div>

                      <h2 className="text-lg font-semibold">
                        {task.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <FolderKanban className="h-4 w-4" />

                        <span>{task.project_name}</span>

                        {task.organization_name && (
                          <>
                            <span>·</span>
                            <span>{task.organization_name}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4" />
                        Submitted: {formatDate(
                          task.submission_created_at ?? task.submitted_at
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Submission message
                    </p>

                    <p className="whitespace-pre-wrap text-sm">
                      {task.submission_description ||
                        task.description ||
                        "No submission message provided."}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <UserRound className="h-4 w-4" />

                        <span>
                          Submitted by:{" "}
                          <span className="font-medium text-foreground">
                            {task.submitter_email ||
                              task.assignee_email ||
                              "Unknown user"}
                          </span>
                        </span>
                      </div>

                      {task.due_date && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <CalendarDays className="h-4 w-4" />

                          <span>
                            Due: {formatDate(task.due_date)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() =>
                          handleReview(task, "approved")
                        }
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="mr-2 h-4 w-4" />
                        )}

                        Approve
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() => {
                          setActionError(null);

                          setExpandedTaskId(
                            isExpanded ? null : task.id
                          );
                        }}
                        disabled={isProcessing}
                      >
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Request Changes
                      </Button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="space-y-3 rounded-lg border p-4">
                      <label htmlFor="review-feedback" className="text-sm font-medium">
                        Feedback for the assignee
                      </label>

                      <textarea id="review-feedback"
                        value={comments[task.id] ?? ""}
                        onChange={(event) =>
                          setComments((previous) => ({
                            ...previous,
                            [task.id]: event.target.value,
                          }))
                        }
                        placeholder="Explain what needs to be changed..."
                        rows={4}
                        maxLength={3000}
                        className="w-full resize-y rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                      />

                      <div className="flex justify-between gap-3">
                        <span className="text-xs text-muted-foreground">
                          {(comments[task.id] ?? "").length}/3000
                        </span>

                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            onClick={() =>
                              setExpandedTaskId(null)
                            }
                            disabled={isProcessing}
                          >
                            <X className="mr-2 h-4 w-4" />
                            Cancel
                          </Button>

                          <Button
                            variant="destructive"
                            onClick={() =>
                              handleReview(
                                task,
                                "changes_requested"
                              )
                            }
                            disabled={
                              isProcessing ||
                              !(comments[task.id] ?? "").trim()
                            }
                          >
                            {isProcessing && (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}

                            Send Feedback
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}