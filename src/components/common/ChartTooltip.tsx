import { formatCurrencyFull, formatNumberFull } from '@/lib/utils';

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
  }>;
  label?: string;
  formatter?: 'currency' | 'number' | 'percent';
}

export function ChartTooltip({ active, payload, label, formatter = 'currency' }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const formatValue = (value: number) => {
    if (formatter === 'currency') return formatCurrencyFull(value);
    if (formatter === 'percent') return `${value.toFixed(1)}%`;
    return formatNumberFull(value);
  };

  return (
    <div className="rounded-lg border border-border bg-popover p-3 shadow-md">
      {label && <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: entry.color }} />
            <span className="text-muted-foreground">{entry.name}:</span>
            <span className="font-medium text-foreground">{formatValue(entry.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
