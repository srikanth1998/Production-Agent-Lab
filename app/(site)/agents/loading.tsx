import { AgentGridSkeleton } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";

export default function AgentsLoading() {
  return (
    <div>
      <section className="border-b bg-muted/30">
        <div className="container py-12 sm:py-16">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="mt-4 h-4 w-full max-w-2xl" />
          <Skeleton className="mt-2 h-4 w-2/3 max-w-xl" />
        </div>
      </section>
      <section className="container py-10 sm:py-12">
        <Skeleton className="h-10 w-full" />
        <div className="mt-8">
          <AgentGridSkeleton count={6} />
        </div>
      </section>
    </div>
  );
}
