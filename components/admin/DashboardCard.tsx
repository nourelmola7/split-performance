import { Card } from "@/components/ui/Card";

type DashboardCardProps = {
  label: string;
  value: string;
  detail: string;
};

export function DashboardCard({ detail, label, value }: DashboardCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-surface-muted">{label}</div>
          <div className="mt-3 text-4xl font-black text-white">{value}</div>
        </div>
        <div className="h-10 w-1 rounded-md bg-brand-orange" />
      </div>
      <p className="mt-4 text-sm">{detail}</p>
    </Card>
  );
}
