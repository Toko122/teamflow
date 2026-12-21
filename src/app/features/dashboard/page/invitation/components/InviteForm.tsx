
"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Mail,
  Search,
  Send,
  UserPlus,
  X,
  Check,
} from "lucide-react";

import axios from "@/lib/axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type {
  InvitationProject,
  SearchUser,
} from "../types/invitation";

type Props = {
  projects: InvitationProject[];
  onSent: () => void;
};

export default function InviteForm({
  projects,
  onSent,
}: Props) {
  const [projectId, setProjectId] = useState("");
  const [email, setEmail] = useState("");

  const [users, setUsers] = useState<SearchUser[]>([]);
  const [selectedUser, setSelectedUser] =
    useState<SearchUser | null>(null);

  const [searching, setSearching] = useState(false);
  const [sending, setSending] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Search users
  useEffect(() => {
    const query = email.trim();

    if (query.length < 2 || selectedUser || !projectId) {
      setUsers([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setSearching(true);
        setError("");

        const response = await axios.get(
          "/features/dashboard/page/invitation/api/search",
          {
            params: {
              email: query,
              projectId,
            },
            signal: controller.signal,
          }
        );

        setUsers(response.data.users || []);

      } catch (err: any) {
        if (err.code !== "ERR_CANCELED") {
          console.error(
            "USER SEARCH ERROR:",
            err.response?.data || err
          );

          setUsers([]);

          setError(
            err.response?.data?.message ||
              "Failed to search users."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [email, selectedUser, projectId]);

  // Select user
  const handleSelectUser = (user: SearchUser) => {
    if (
      user.is_project_member ||
      user.has_pending_invitation
    ) {
      return;
    }

    setSelectedUser(user);
    setEmail(user.email);
    setUsers([]);

    setError("");
    setMessage("");
  };

  // Clear selection
  const handleClearSelection = () => {
    setSelectedUser(null);
    setEmail("");
    setUsers([]);

    setError("");
    setMessage("");
  };

  // Send invitation
  const handleSend = async () => {
    if (!projectId) {
      setError("Please select a project.");
      return;
    }

    if (!selectedUser) {
      setError("Please select a user from the search results.");
      return;
    }

    try {
      setSending(true);
      setError("");
      setMessage("");

      await axios.post(
        "/features/dashboard/page/invitation/api/send",
        {
          projectId,
          recipientId: selectedUser.id,
        }
      );

      setMessage("Invitation sent successfully.");

      setEmail("");
      setSelectedUser(null);
      setUsers([]);

      onSent();

    } catch (err: any) {
      console.error(
        "SEND INVITATION ERROR:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to send invitation."
      );

    } finally {
      setSending(false);
    }
  };

     useEffect(() => {
  if (!message && !error) return;

  const timeout = setTimeout(() => {
    setMessage("");
    setError("");
  }, 2000);

  return () => clearTimeout(timeout);
}, [message, error]);

  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">

      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <UserPlus className="h-5 w-5 text-primary" />
        </div>

        <div>
          <h2 className="font-semibold">
            Invite a team member
          </h2>

          <p className="text-sm text-muted-foreground">
            Invite someone to collaborate on a project.
          </p>
        </div>
      </div>

      {/* Form fields */}
      <div className="grid gap-4 md:grid-cols-2">

        {/* Project selection */}
        <div className="space-y-2">
          <label
            htmlFor="invitation-project"
            className="text-sm font-medium"
          >
            Select project
          </label>

          <select
            id="invitation-project"
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setUsers([]);
              setSelectedUser(null);
              setEmail("");
              setError("");
              setMessage("");
            }}
            disabled={sending}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition-colors focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">
              Choose a project
            </option>

            {projects.map((project) => (
              <option
                key={project.id}
                value={project.id}
              >
                {project.name}
              </option>
            ))}
          </select>
        </div>

        {/* Email search */}
        <div className="relative space-y-2">
          <label
            htmlFor="invitation-email"
            className="text-sm font-medium"
          >
            User email
          </label>

          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              id="invitation-email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSelectedUser(null);
                setUsers([]);
                setError("");
                setMessage("");
              }}
              placeholder={
                projectId
                  ? "Enter at least 2 characters..."
                  : "Select a project first"
              }
              autoComplete="off"
              disabled={sending || !projectId}
              className="pl-9 pr-10"
            />

            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {searching ? (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <Search className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </div>

          {/* Search results */}
          {users.length > 0 && !selectedUser && (
            <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border bg-popover shadow-lg">
              {users.map((user) => {
                const alreadyMember =
                  user.is_project_member;

                const invitationPending =
                  user.has_pending_invitation;

                return (
                  <button
                    key={user.id}
                    type="button"
                    disabled={
                      alreadyMember || invitationPending
                    }
                    onClick={() => handleSelectUser(user)}
                    className="flex w-full items-center gap-3 border-b px-4 py-3 text-left transition-colors last:border-0 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {user.fullname?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {user.fullname}
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>

                    {alreadyMember ? (
                      <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
                        Already a member
                      </span>
                    ) : invitationPending ? (
                      <span className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600">
                        Invitation pending
                      </span>
                    ) : (
                      <UserPlus className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Searching */}
          {searching && (
            <p className="text-xs text-muted-foreground">
              Searching users...
            </p>
          )}

          {/* Project required */}
          {!projectId && (
            <p className="text-xs text-muted-foreground">
              Select a project before searching for users.
            </p>
          )}

          {/* No results */}
          {!searching &&
            !!projectId &&
            email.trim().length >= 2 &&
            users.length === 0 &&
            !selectedUser &&
            !error && (
              <p className="text-xs text-muted-foreground">
                No matching users found.
              </p>
            )}

          {/* Minimum characters */}
          {email.trim().length > 0 &&
            email.trim().length < 2 && (
              <p className="text-xs text-muted-foreground">
                Enter at least 2 characters to search.
              </p>
            )}
        </div>
      </div>

      {/* Selected user */}
      {selectedUser && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {selectedUser.fullname?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {selectedUser.fullname}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {selectedUser.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 sm:inline-flex">
              <Check className="h-3 w-3" />
              Selected
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleClearSelection}
              disabled={sending}
              aria-label="Remove selected user"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2">
          <p className="text-sm text-destructive">
            {error}
          </p>
        </div>
      )}

      {/* Success */}
      {message && (
        <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
          <p className="text-sm text-emerald-600">
            {message}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          New members will join with the Member role.
        </p>

        <Button
          type="button"
          onClick={handleSend}
          disabled={
            sending ||
            !selectedUser ||
            !projectId
          }
          className="w-full sm:w-auto"
        >
          {sending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Send className="mr-2 h-4 w-4" />
          )}

          {sending ? "Sending..." : "Send Invitation"}
        </Button>
      </div>
    </section>
  );
}
