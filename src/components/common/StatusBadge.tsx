import { cn } from '@/lib/utils';
import type { PipelineStatus } from '@/types';

const statusConfig: Record<string, { label: string; classes: string; dot: string }> = {
  SUCCESS: { label: 'Success', classes: 'bg-success/10 text-success border-success/20', dot: 'bg-success' },
  RUNNING: { label: 'Running', classes: 'bg-info/10 text-info border-info/20', dot: 'bg-info animate-pulse' },
  FAILED: { label: 'Failed', classes: 'bg-destructive/10 text-destructive border-destructive/20', dot: 'bg-destructive' },
  WARNING: { label: 'Warning', classes: 'bg-warning/10 text-warning border-warning/20', dot: 'bg-warning' },
  INFO: { label: 'Info', classes: 'bg-info/10 text-info border-info/20', dot: 'bg-info' },
  Connected: { label: 'Connected', classes: 'bg-success/10 text-success border-success/20', dot: 'bg-success' },
  Available: { label: 'Available', classes: 'bg-muted text-muted-foreground border-border', dot: 'bg-muted-foreground' },
  Error: { label: 'Error', classes: 'bg-destructive/10 text-destructive border-destructive/20', dot: 'bg-destructive' },
  Syncing: { label: 'Syncing', classes: 'bg-info/10 text-info border-info/20', dot: 'bg-info animate-pulse' },
  Active: { label: 'Active', classes: 'bg-success/10 text-success border-success/20', dot: 'bg-success' },
  Inactive: { label: 'Inactive', classes: 'bg-muted text-muted-foreground border-border', dot: 'bg-muted-foreground' },
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const config = statusConfig[status] ?? {
    label: status,
    classes: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium',
        config.classes,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  );
}

export type { PipelineStatus };
