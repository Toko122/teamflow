
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import ProjectPageClient from "./ProjectPageClient";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

function ProjectLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

async function ProjectContent({ params }: Props) {
  const { id } = await params;

  return <ProjectPageClient projectId={id} />;
}

export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<ProjectLoading />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}
