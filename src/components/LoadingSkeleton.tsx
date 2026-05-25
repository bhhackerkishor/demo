import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function LoadingSkeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn("shimmer-skeleton rounded-lg bg-white/5", className)}
      {...props}
    />
  );
}

export function LoadingCardSkeleton() {
  return (
    <div className="glass-panel rounded-2xl p-6 space-y-4">
      <LoadingSkeleton className="h-40 w-full" />
      <LoadingSkeleton className="h-6 w-3/4" />
      <LoadingSkeleton className="h-4 w-1/2" />
      <div className="flex gap-2 pt-2">
        <LoadingSkeleton className="h-8 w-20" />
        <LoadingSkeleton className="h-8 w-20" />
      </div>
    </div>
  );
}
