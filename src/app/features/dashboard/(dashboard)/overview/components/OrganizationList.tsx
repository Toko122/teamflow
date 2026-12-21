
import { Building2, ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { OverviewOrganization } from "../types/overview";

interface Props {
  organizations: OverviewOrganization[];
}

export default function OrganizationList({
  organizations,
}: Props) {
  if (!organizations.length) {
    return (
      <div className="py-8 text-center">
        <Building2 className="mx-auto h-8 w-8 text-muted-foreground" />

        <p className="mt-3 text-sm font-medium">
          No organizations found
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Create an organization to start collaborating.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y">
      {organizations.map((organization) => (
        <div
          key={organization.id}
          className="flex items-center justify-between gap-3 py-4"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-lg bg-muted p-2">
              <Building2 className="h-5 w-5 text-muted-foreground" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {organization.name}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {Number(organization.members_count)} members
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant={
                organization.user_role === "owner"
                  ? "default"
                  : "secondary"
              }
            >
              {organization.user_role}
            </Badge>

            <Button variant="ghost" size="icon">
              <a
                href={`/features/dashboard/page/organizations/${organization.id}`}
                aria-label={`Open ${organization.name}`}
              >
                <ArrowUpRight className="h-4 w-4 cursor-pointer" />
              </a>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
