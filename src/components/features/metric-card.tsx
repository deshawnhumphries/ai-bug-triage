import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
};

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
}: MetricCardProps) {
  return (
    <section className="rounded-xl border border-border bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            {title}
          </p>

          <p className="text-2xl font-semibold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-primary">
          <Icon className="size-5" />
        </div>
      </div>

      {description && (
        <p className="mt-3 text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </section>
  );
}
