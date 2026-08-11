import { useState } from 'react';
import {
  Database, FileCode, GitBranch, BarChart3, Sparkles, ChevronDown,
  Layers,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingState } from '@/components/common/LoadingState';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { useFetch } from '@/hooks/useFetch';
import { getDataLineage } from '@/services/analyticsService';
import { formatNumberFull, relativeTime } from '@/lib/utils';
import type { LineageNode, LineageLayer } from '@/types';

const layerConfig: Record<LineageLayer, { label: string; color: string; bg: string; icon: typeof Database }> = {
  source: { label: 'Source', color: 'text-info', bg: 'bg-info/10 border-info/20', icon: Database },
  raw: { label: 'Raw', color: 'text-muted-foreground', bg: 'bg-muted/40 border-border', icon: FileCode },
  staging: { label: 'Staging', color: 'text-chart-2', bg: 'bg-chart-2/10 border-chart-2/20', icon: GitBranch },
  transformation: { label: 'Transformation', color: 'text-primary', bg: 'bg-primary/10 border-primary/20', icon: Layers },
  analytics: { label: 'Analytics', color: 'text-success', bg: 'bg-success/10 border-success/20', icon: BarChart3 },
  ai: { label: 'AI', color: 'text-warning', bg: 'bg-warning/10 border-warning/20', icon: Sparkles },
};

export function DataLineagePage() {
  const { data, loading } = useFetch(() => getDataLineage(), []);
  const [selectedNode, setSelectedNode] = useState<LineageNode | null>(null);

  if (loading || !data) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader title="Data Lineage" subtitle="Understand how data moves through the RetailPulse platform." />

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3">
        {Object.entries(layerConfig).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${cfg.bg.split(' ')[0]}`} />
            <span className="text-xs font-medium text-muted-foreground">{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* Lineage Graph */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-1 py-4">
            {data.nodes.map((node, i) => {
              const cfg = layerConfig[node.layer];
              const Icon = cfg.icon;
              return (
                <div key={node.id} className="flex flex-col items-center">
                  <button
                    onClick={() => setSelectedNode(node)}
                    className={`flex w-80 items-center gap-3 rounded-lg border p-3 text-left transition-all hover:shadow-md ${cfg.bg}`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-background/50">
                      <Icon className={`h-4 w-4 ${cfg.color}`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-mono text-sm font-medium text-foreground">{node.label}</p>
                      <p className="text-xs text-muted-foreground">{cfg.label} layer</p>
                    </div>
                    {node.status && <StatusBadge status={node.status} />}
                  </button>
                  {i < data.nodes.length - 1 && <ChevronDown className="my-0.5 h-4 w-4 text-muted-foreground" />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Node Details Sheet */}
      <Sheet open={!!selectedNode} onOpenChange={(open) => !open && setSelectedNode(null)}>
        <SheetContent className="w-96 sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-mono">{selectedNode?.label}</SheetTitle>
            <SheetDescription>
              {selectedNode && layerConfig[selectedNode.layer].label} layer
            </SheetDescription>
          </SheetHeader>
          {selectedNode && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Layer</span>
                <Badge variant="secondary">{layerConfig[selectedNode.layer].label}</Badge>
              </div>
              {selectedNode.source && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Source</span>
                  <span className="font-mono text-sm text-foreground">{selectedNode.source}</span>
                </div>
              )}
              {selectedNode.destination && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Destination</span>
                  <span className="font-mono text-sm text-foreground">{selectedNode.destination}</span>
                </div>
              )}
              {selectedNode.rowCount !== undefined && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Row Count</span>
                  <span className="text-sm font-medium text-foreground">{formatNumberFull(selectedNode.rowCount)}</span>
                </div>
              )}
              {selectedNode.lastUpdated && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Updated</span>
                  <span className="text-sm text-foreground">{relativeTime(selectedNode.lastUpdated)}</span>
                </div>
              )}
              {selectedNode.status && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <StatusBadge status={selectedNode.status} />
                </div>
              )}
              {selectedNode.columns && selectedNode.columns.length > 0 && (
                <div className="rounded-lg border border-border bg-muted/30 p-4">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Columns</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.columns.map((col) => (
                      <span key={col} className="rounded bg-background px-2 py-0.5 font-mono text-xs text-foreground">
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
