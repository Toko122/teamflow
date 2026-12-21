export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-52 rounded-lg bg-muted" />
      <div className="h-12 w-full rounded-xl bg-muted" />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-48 rounded-2xl bg-muted"
          />
        ))}
      </div>
    </div>
  );
}