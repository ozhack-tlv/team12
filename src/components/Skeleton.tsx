export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse px-5 pt-10" aria-busy="true" aria-label="טוען">
      <div className="mb-4 h-4 w-28 rounded-full bg-sand" /><div className="mb-3 h-9 w-3/4 rounded-2xl bg-sand" /><div className="mb-8 h-1 w-full rounded-full bg-sand" />
      <div className="mb-6 h-24 rounded-2xl bg-cream" /><div className="space-y-3"><div className="h-4 rounded-full bg-sand/70" /><div className="h-4 w-11/12 rounded-full bg-sand/70" /><div className="h-4 w-4/5 rounded-full bg-sand/70" /></div>
    </div>
  );
}
