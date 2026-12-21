import MyTasksClient from "./my-tasks/MyTasksClient";

export default function MyTasksPage() {
  return (
    <div className="min-h-full bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      <MyTasksClient />
    </div>
  );
}