import { Badge } from "@/components/ui/badge";
import type { Severity } from "@/lib/validations/ai-analysis";

type SeverityBadgeProps = {
  severity: Severity;
};

const severityStyles: Record<Severity, string> = {
  CRITICAL: "border-red-200 bg-red-50 text-red-700",
  HIGH: "border-orange-200 bg-orange-50 text-orange-700",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-700",
  LOW: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const severityLabels: Record<Severity, string> = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={severityStyles[severity]}
    >
      {severityLabels[severity]}
    </Badge>
  );
}
