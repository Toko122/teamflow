
"use client";

import {
  ChevronDown,
  FolderKanban,
  FolderLock,
  Users,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Badge } from "@/components/ui/badge";

import ProjectList from "./ProjectList";

import type { OverviewProject } from "../types/overview";

interface Props {
  ownedProjects: OverviewProject[];
  participatingProjects: OverviewProject[];
  totalProjects: number;
}

export default function ProjectBreakdown({
  ownedProjects,
  participatingProjects,
  totalProjects,
}: Props) {
  return (
    <section className="min-w-0 space-y-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight">
          Project Breakdown
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage and explore your projects.
        </p>
      </div>

      <Accordion
        
        defaultValue={[]}
        className="w-full space-y-3"
      >
        <AccordionItem
          value="owned"
          className="rounded-xl border px-4"
        >
          <AccordionTrigger className="gap-3 py-4 hover:no-underline">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <FolderLock className="h-5 w-5 text-primary" />
              </div>

              <div className="min-w-0 text-left">
                <p className="text-sm font-semibold">
                  Owned Projects
                </p>
                <p className="text-xs text-muted-foreground">
                  Projects you own or manage.
                </p>
              </div>

              <Badge variant="secondary" className="ml-auto mr-2">
                {ownedProjects.length}
              </Badge>
            </div>
          </AccordionTrigger>

          <AccordionContent className="pb-4">
            <ProjectList projects={ownedProjects} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          value="participating"
          className="rounded-xl border px-4"
        >
          <AccordionTrigger className="gap-3 py-4 hover:no-underline">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="rounded-lg bg-blue-500/10 p-2">
                <Users className="h-5 w-5 text-blue-500" />
              </div>

              <div className="min-w-0 text-left">
                <p className="text-sm font-semibold">
                  Participating Projects
                </p>
                <p className="text-xs text-muted-foreground">
                  Projects shared with you.
                </p>
              </div>

              <Badge variant="secondary" className="ml-auto mr-2">
                {participatingProjects.length}
              </Badge>
            </div>
          </AccordionTrigger>

          <AccordionContent className="pb-4">
            <ProjectList projects={participatingProjects} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <FolderKanban className="h-3.5 w-3.5" />
        <span>
          Showing {totalProjects} projects across your workspace.
        </span>
      </div>
    </section>
  );
}
