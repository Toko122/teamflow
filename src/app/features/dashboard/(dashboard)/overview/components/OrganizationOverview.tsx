
"use client";

import Link from "next/link";

import {
  Building2,
  Users,
  ArrowUpRight,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Badge } from "@/components/ui/badge";

import type { OverviewOrganization } from "../types/overview";

interface Props {
  organizations: OverviewOrganization[];
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function getRoleVariant(role: string) {
  if (role === "owner") return "default";
  if (role === "admin") return "secondary";
  return "outline";
}

export default function OrganizationOverview({
  organizations,
}: Props) {
  return (
    <section className="min-w-0 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Organizations
          </h2>

          <p className="text-sm text-muted-foreground">
            Your organization memberships.
          </p>
        </div>

        <Badge variant="secondary">
          {organizations.length} total
        </Badge>
      </div>

      {organizations.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <Building2 className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

          <p className="text-sm font-medium">
            No organizations yet
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Create or join an organization to get started.
          </p>
        </div>
      ) : (
        <Accordion
          
          className="space-y-3"
        >
          {organizations.map((organization) => (
            <AccordionItem
              key={organization.id}
              value={organization.id}
              className="rounded-xl border px-4"
            >
              <AccordionTrigger className="gap-3 py-4 hover:no-underline">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="shrink-0 rounded-lg border bg-muted/50 p-2.5">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>

                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-semibold">
                      {organization.name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {Number(organization.members_count)} members
                    </p>
                  </div>

                  <Badge
                    variant={getRoleVariant(organization.user_role)}
                    className="mr-2 capitalize"
                  >
                    {organization.user_role}
                  </Badge>
                </div>
              </AccordionTrigger>

              <AccordionContent className="pb-4">
                <div className="space-y-3 rounded-lg bg-muted/40 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      Members
                    </span>

                    <span className="font-medium tabular-nums">
                      {Number(organization.members_count)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Your role
                    </span>

                    <span className="font-medium capitalize">
                      {organization.user_role}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Created
                    </span>

                    <span className="font-medium">
                      {formatDate(organization.created_at)}
                    </span>
                  </div>

                  <Link
                    href={`/features/dashboard/page/organizations/${organization.id}`}
                    className="flex items-center justify-center gap-2 rounded-md border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-accent"
                  >
                    View Organization
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </section>
  );
}
