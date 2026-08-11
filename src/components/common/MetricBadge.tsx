import { cn } from '@/lib/utils';

interface MetricBadgeProps {
  label: string;
  value: number | string;
  color?: 'success' | 'warning' | 'destructive' | 'info' | 'primary' | 'muted';
  className?: string;
}

const colorMap: Record<string, string> = {
  success: 'border-success/20 bg-success/5 text-success',
  warning: 'border-warning/20 bg-warning/5 text-warning',
  destructive: 'border-destructive/20 bg-destructive/5 text-destructive',
  info: 'border-info/20 bg-info/5 text-info',
  primary: 'border-primary/20 bg-primary/5 text-primary',
  muted: 'border-border bg-muted/50 text-muted-foreground',
};

export function MetricBadge({ label, value, color = 'muted', className }: MetricBadgeProps) {
  return (
    <div className={cn('rounded-lg border px-3 py-2', colorMap[color], className)}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={cn('mt-0.5 text-lg font-semibold', colorMap[color].split(' ').pop())}>{value}</p>
    </div>
  );
}
