
import type { ReactNode } from "react";

type Props = {
  icon: ReactNode;
  label: string;
  value: string | number;
  color: "violet" | "blue" | "amber";
};

const colors = {
  violet: "bg-violet-50 text-violet-600",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
};

export default function OrganizationStatCard({
  icon,
  label,
  value,
  color,
}: Props) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}
      >
        {icon}
      </div>

      <p className="mt-4 text-sm font-medium text-gray-500">
        {label}
      </p>

      <h3 className="mt-1 text-2xl font-bold text-gray-900">
        {value}
      </h3>
    </div>
  );
}
