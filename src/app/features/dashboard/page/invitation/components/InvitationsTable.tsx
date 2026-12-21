
"use client";

import { useState } from "react";

import {
  Check,
  Clock3,
  Loader2,
  X,
  Mail,
  Send,
  Inbox,
  Trash2,
  AlertTriangle,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

import type {
  Invitation,
  ProjectMemberRole,
} from "../types/invitation";

import type { InvitationView } from "../page";

type Props = {
  invitations: Invitation[];
  loading: boolean;
  view: InvitationView;

  onRespond: (
    id: string,
    action: "accept" | "reject"
  ) => Promise<void>;

  onChangeRole: (
    projectId: string,
    userId: string,
    role: ProjectMemberRole
  ) => Promise<void>;

  onRemoveMember: (
    projectId: string,
    userId: string
  ) => Promise<void>;
};

function StatusBadge({
  status,
}: {
  status: Invitation["status"];
}) {
  if (status === "accepted") {
    return (
      <Badge className="border-0 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10">
        <Check className="mr-1 h-3 w-3" />
        Accepted
      </Badge>
    );
  }

  if (status === "rejected") {
    return (
      <Badge className="border-0 bg-destructive/10 text-destructive hover:bg-destructive/10">
        <X className="mr-1 h-3 w-3" />
        Rejected
      </Badge>
    );
  }

  if (status === "expired") {
    return <Badge variant="secondary">Expired</Badge>;
  }

  return (
    <Badge className="border-0 bg-amber-500/10 text-amber-600 hover:bg-amber-500/10">
      <Clock3 className="mr-1 h-3 w-3" />
      Pending
    </Badge>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function UserInfo({
  name,
  email,
}: {
  name?: string | null;
  email?: string | null;
}) {
  return (
    <div className="min-w-0">
      <p className="truncate font-medium">
        {name || "Unknown user"}
      </p>

      <p className="truncate text-xs text-muted-foreground">
        {email || "No email"}
      </p>
    </div>
  );
}

export default function InvitationsTable({
  invitations,
  loading,
  view,
  onRespond,
  onChangeRole,
  onRemoveMember,
}: Props) {
  const [processingId, setProcessingId] =
    useState<string | null>(null);

  const [managingId, setManagingId] =
    useState<string | null>(null);

  const [removeTarget, setRemoveTarget] =
    useState<Invitation | null>(null);

  const [removing, setRemoving] = useState(false);

  const isMembersView = view === "members";

  const title =
    view === "members"
      ? "No project members"
      : view === "sent"
        ? "No pending invitations"
        : view === "received"
          ? "No received invitations"
          : "No invitations yet";

  const description =
    view === "members"
      ? "Members you invite and who accept will appear here."
      : view === "sent"
        ? "Invitations you send will appear here until they are accepted or rejected."
        : view === "received"
          ? "Invitations sent to you will appear here."
          : "Invitations you send or receive will appear here.";

  const handleRespond = async (
    id: string,
    action: "accept" | "reject"
  ) => {
    try {
      setProcessingId(id);
      await onRespond(id, action);

      window.dispatchEvent(
        new Event("teamflow:invitations-updated")
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleRoleChange = async (
    invitation: Invitation,
    role: ProjectMemberRole
  ) => {
    if (!invitation.recipient_id) return;
    if (!invitation.project_role) return;
    if (invitation.project_role === role) return;

    try {
      setManagingId(invitation.id);

      await onChangeRole(
        invitation.project_id,
        invitation.recipient_id,
        role
      );
    } finally {
      setManagingId(null);
    }
  };

  const handleRemove = async () => {
    if (
      !removeTarget?.recipient_id ||
      removing
    ) {
      return;
    }

    try {
      setRemoving(true);

      await onRemoveMember(
        removeTarget.project_id,
        removeTarget.recipient_id
      );

      setRemoveTarget(null);
    } catch (error) {
      console.error(
        "REMOVE PROJECT MEMBER ERROR:",
        error
      );
    } finally {
      setRemoving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-xl border bg-card">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />

          <p className="text-sm text-muted-foreground">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (invitations.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed bg-card p-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
          {isMembersView ? (
            <Users className="h-6 w-6 text-muted-foreground" />
          ) : (
            <Mail className="h-6 w-6 text-muted-foreground" />
          )}
        </div>

        <h3 className="text-base font-semibold">
          {title}
        </h3>

        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      </div>
    );
  }

  const renderActions = (invitation: Invitation) => {
    const isReceived =
      invitation.direction === "received";

    const isProcessing =
      processingId === invitation.id;

    const isManaging =
      managingId === invitation.id;

    if (
      !isMembersView &&
      isReceived &&
      invitation.status === "pending"
    ) {
      return (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            onClick={() =>
              handleRespond(invitation.id, "accept")
            }
            disabled={isProcessing}
          >
            {isProcessing ? (
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
            ) : (
              <Check className="mr-1 h-4 w-4" />
            )}
            Accept
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              handleRespond(invitation.id, "reject")
            }
            disabled={isProcessing}
          >
            <X className="mr-1 h-4 w-4" />
            Reject
          </Button>
        </div>
      );
    }

    if (isMembersView) {
      if (
        !invitation.recipient_id ||
        !invitation.project_role
      ) {
        return (
          <span className="text-xs text-muted-foreground">
            Member information unavailable
          </span>
        );
      }

      if (invitation.project_role === "owner") {
        return (
          <span className="text-xs text-muted-foreground">
            Project Owner
          </span>
        );
      }

      return (
        <div className="flex items-center justify-end gap-2">
          <select
            value={invitation.project_role}
            onChange={(event) =>
              handleRoleChange(
                invitation,
                event.target.value as ProjectMemberRole
              )
            }
            disabled={isManaging}
            className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>

          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              setRemoveTarget(invitation)
            }
            disabled={isManaging}
          >
            {isManaging ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Trash2 className="mr-1 h-4 w-4" />
                Remove
              </>
            )}
          </Button>
        </div>
      );
    }

    if (
      !isReceived &&
      invitation.status === "pending"
    ) {
      return (
        <span className="text-xs text-muted-foreground">
          Awaiting response
        </span>
      );
    }

    if (isReceived) {
      return (
        <span className="text-xs text-muted-foreground">
          Responded
        </span>
      );
    }

    return (
      <span className="text-xs text-muted-foreground">
        No actions
      </span>
    );
  };

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr className="border-b text-left">
                <th className="px-5 py-4 font-medium">
                  Project
                </th>

                <th className="px-5 py-4 font-medium">
                  User
                </th>

                <th className="px-5 py-4 font-medium">
                  {isMembersView ? "Role" : "Type"}
                </th>

                <th className="px-5 py-4 font-medium">
                  Date
                </th>

                {!isMembersView && (
                  <th className="px-5 py-4 font-medium">
                    Status
                  </th>
                )}

                <th className="px-5 py-4 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {invitations.map((invitation) => {
                const received =
                  invitation.direction === "received";

                return (
                  <tr
                    key={invitation.id}
                    className="border-b last:border-0 transition-colors hover:bg-muted/30"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {invitation.project_name}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <UserInfo
                        name={
                          received
                            ? invitation.sender_name
                            : invitation.recipient_name
                        }
                        email={
                          received
                            ? invitation.sender_email
                            : invitation.recipient_email
                        }
                      />
                    </td>

                    <td className="px-5 py-4">
                      {isMembersView ? (
                        <Badge variant="secondary">
                          {invitation.project_role}
                        </Badge>
                      ) : received ? (
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <Inbox className="h-4 w-4" />
                          Received
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <Send className="h-4 w-4" />
                          Sent
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                      {formatDate(invitation.created_at)}
                    </td>

                    {!isMembersView && (
                      <td className="px-5 py-4">
                        <StatusBadge
                          status={invitation.status}
                        />
                      </td>
                    )}

                    <td className="px-5 py-4 text-right">
                      {renderActions(invitation)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {invitations.map((invitation) => {
          const received =
            invitation.direction === "received";

          return (
            <div
              key={invitation.id}
              className="space-y-4 rounded-xl border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {invitation.project_name}
                  </p>

                  <div className="mt-2">
                    <UserInfo
                      name={
                        received
                          ? invitation.sender_name
                          : invitation.recipient_name
                      }
                      email={
                        received
                          ? invitation.sender_email
                          : invitation.recipient_email
                      }
                    />
                  </div>
                </div>

                {!isMembersView && (
                  <StatusBadge
                    status={invitation.status}
                  />
                )}
              </div>

              <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  {isMembersView ? (
                    <>
                      <Users className="h-3.5 w-3.5" />
                      {invitation.project_role}
                    </>
                  ) : received ? (
                    <>
                      <Inbox className="h-3.5 w-3.5" />
                      Received
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Sent
                    </>
                  )}
                </span>

                <span>
                  {formatDate(invitation.created_at)}
                </span>
              </div>

              <div className="border-t pt-3">
                {isMembersView ? (
                  invitation.recipient_id &&
                  invitation.project_role &&
                  invitation.project_role !== "owner" ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-muted-foreground">
                          Project role
                        </span>

                        <select
                          value={invitation.project_role}
                          onChange={(event) =>
                            handleRoleChange(
                              invitation,
                              event.target.value as ProjectMemberRole
                            )
                          }
                          disabled={
                            managingId === invitation.id
                          }
                          className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                        >
                          <option value="member">
                            Member
                          </option>

                          <option value="admin">
                            Admin
                          </option>
                        </select>
                      </div>

                      <Button
                        variant="destructive"
                        size="sm"
                        className="w-full"
                        onClick={() =>
                          setRemoveTarget(invitation)
                        }
                        disabled={
                          managingId === invitation.id
                        }
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove from project
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Project Owner
                    </p>
                  )
                ) : (
                  <div className="flex flex-wrap justify-end gap-2">
                    {renderActions(invitation)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Remove confirmation dialog */}
      <AlertDialog
        open={!!removeTarget}
        onOpenChange={(open) => {
          if (!open && !removing) {
            setRemoveTarget(null);
          }
        }}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>

            <AlertDialogTitle className="text-lg">
              Remove project member?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-sm leading-6">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {removeTarget?.recipient_name ||
                  removeTarget?.recipient_email ||
                  "this member"}
              </span>{" "}
              from{" "}
              <span className="font-semibold text-foreground">
                {removeTarget?.project_name}
              </span>
              ?

              <br />
              <br />

              This person will lose access to this project
              and its resources. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel disabled={removing}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleRemove();
              }}
              disabled={removing}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {removing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove member
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
