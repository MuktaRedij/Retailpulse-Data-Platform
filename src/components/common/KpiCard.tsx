import type { ReactNode } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkline } from '@/components/common/Sparkline';
import { cn } from '@/lib/utils';
import { formatTrend } from '@/lib/utils';

const accentColors: Record<string, { icon: string; spark: string }> = {
  primary: { icon: 'text-primary bg-primary/10', spark: 'hsl(var(--primary))' },
  success: { icon: 'text-success bg-success/10', spark: 'hsl(var(--success))' },
  warning: { icon: 'text-warning bg-warning/10', spark: 'hsl(var(--warning))' },
  info: { icon: 'text-info bg-info/10', spark: 'hsl(var(--info))' },
  destructive: { icon: 'text-destructive bg-destructive/10', spark: 'hsl(var(--destructive))' },
};

interface KpiCardProps {
  label: string;
  value: string;
  trend: number;
  trendLabel: string;
  icon: ReactNode;
  sparkline: number[];
  accent?: keyof typeof accentColors;
}

export function KpiCard({
  label,
  value,
  trend,
  trendLabel,
  icon,
  sparkline,
  accent = 'primary',
}: KpiCardProps) {
  const colors = accentColors[accent];
  const isPositive = trend >= 0;

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          </div>
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', colors.icon)}>
            {icon}
          </div>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-xs font-medium',
                isPositive ? 'text-success' : 'text-destructive',
              )}
            >
              {isPositive ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {formatTrend(trend)}
            </span>
            <span className="text-xs text-muted-foreground">{trendLabel}</span>
          </div>
          <Sparkline data={sparkline} color={colors.spark} height={32} className="w-20" />
        </div>
      </CardContent>
    </Card>
  );
}
