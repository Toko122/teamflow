
import { Mail, Users } from "lucide-react";

type Props = {
  total: number;
  pending: number;
};

export default function InvitationHeader({
  total,
  pending,
}: Props) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Mail className="h-5 w-5 text-primary" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Invitations
          </h1>
        </div>

        <p className="text-sm text-muted-foreground">
          Manage project invitations and collaborate with your team.
        </p>
      </div>

      <div className="flex gap-3">
        <div className="flex items-center gap-2 rounded-xl border px-4 py-3">
          <Users className="h-4 w-4 text-muted-foreground" />

          <div>
            <p className="text-lg font-semibold leading-none">
              {total}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Total
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border px-4 py-3">
          <Mail className="h-4 w-4 text-amber-500" />

          <div>
            <p className="text-lg font-semibold leading-none">
              {pending}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Pending
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
