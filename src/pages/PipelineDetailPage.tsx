import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Database, Download, CheckCircle, Cloud, BarChart3,
  Workflow, Table as TableIcon, ChevronDown, Copy, FileDown,
  CheckCircle2, XCircle, AlertTriangle, Loader2,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { useFetch } from '@/hooks/useFetch';
import { getPipelineDetails } from '@/services/pipelineService';
import { formatNumberFull, formatDateTime, copyToClipboard, downloadText } from '@/lib/utils';
import { toast } from 'sonner';
import type { PipelineDagNode } from '@/types';

const nodeTypeIcons: Record<string, typeof Database> = {
  source: Database,
  extract: Download,
  validate: CheckCircle,
  storage: Cloud,
  warehouse: BarChart3,
  transform: Workflow,
  fact: TableIcon,
};

const logLevelColors: Record<string, string> = {
  INFO: 'text-success',
  WARN: 'text-warning',
  ERROR: 'text-destructive',
  DEBUG: 'text-muted-foreground',
};

export function PipelineDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading } = useFetch(() => getPipelineDetails(id!), [id]);
  const navigate = useNavigate();
  const [selectedNode, setSelectedNode] = useState<PipelineDagNode | null>(null);

  if (loading || !data) return <LoadingState />;

  const { pipeline, dag, runs, logs } = data;

  const handleCopyLogs = async () => {
    const text = logs.map((l) => `${l.timestamp} ${l.level} ${l.message}`).join('\n');
    const ok = await copyToClipboard(text);
    if (ok) toast.success('Logs copied to clipboard');
    else toast.error('Failed to copy logs');
  };

  const handleDownloadLogs = () => {
    const text = logs.map((l) => `${l.timestamp} ${l.level} ${l.message}`).join('\n');
    downloadText(`${pipeline.id}-logs.txt`, text);
    toast.success('Logs downloaded');
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/pipelines')} className="mb-2">
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Back to Pipelines
      </Button>

      <PageHeader
        title={pipeline.name}
        subtitle={pipeline.description}
        actions={<StatusBadge status={pipeline.status} />}
      />

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Last Run</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{formatDateTime(pipeline.lastRun)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Duration</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{pipeline.duration}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Records Processed</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{formatNumberFull(pipeline.recordsProcessed)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Schedule</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{pipeline.schedule}</p>
        </CardContent></Card>
      </div>

      {/* DAG */}
      <Card>
        <CardHeader><CardTitle className="text-base">Pipeline DAG</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-1 py-2">
            {dag.nodes.map((node, i) => {
              const Icon = nodeTypeIcons[node.type] || Database;
              return (
                <div key={node.id} className="flex flex-col items-center">
                  <button
                    onClick={() => setSelectedNode(node)}
                    className="flex w-72 items-center gap-3 rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-primary/40 hover:shadow-sm"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{node.label}</p>
                      <p className="text-xs text-muted-foreground capitalize">{node.type} · {node.duration}</p>
                    </div>
                    <StatusBadge status={node.status} />
                  </button>
                  {i < dag.nodes.length - 1 && (
                    <ChevronDown className="my-0.5 h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Execution History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Execution History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Run ID</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Records</TableHead>
                <TableHead className="pr-6">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {runs.map((run) => (
                <TableRow key={run.runId}>
                  <TableCell className="pl-6 font-mono text-xs text-foreground">{run.runId}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(run.startedAt)}</TableCell>
                  <TableCell className="text-muted-foreground">{run.duration}</TableCell>
                  <TableCell className="text-muted-foreground">{formatNumberFull(run.records)}</TableCell>
                  <TableCell className="pr-6"><StatusBadge status={run.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Log Viewer */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Log Viewer</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyLogs}>
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              Copy Logs
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadLogs}>
              <FileDown className="mr-1.5 h-3.5 w-3.5" />
              Download Logs
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="terminal-log max-h-80 overflow-y-auto rounded-lg bg-slate-900 p-4 scrollbar-thin">
            {logs.map((log, i) => (
              <div key={i} className="flex gap-3 py-0.5 text-xs leading-relaxed">
                <span className="text-slate-500">{log.timestamp}</span>
                <span className={`font-semibold ${logLevelColors[log.level]}`}>{log.level}</span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Node Details Sheet */}
      <Sheet open={!!selectedNode} onOpenChange={(open) => !open && setSelectedNode(null)}>
        <SheetContent className="w-96 sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{selectedNode?.label}</SheetTitle>
            <SheetDescription>DAG node details</SheetDescription>
          </SheetHeader>
          {selectedNode && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={selectedNode.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Type</span>
                <span className="text-sm font-medium capitalize text-foreground">{selectedNode.type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Duration</span>
                <span className="text-sm font-medium text-foreground">{selectedNode.duration}</span>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">
                  This node represents the {selectedNode.type} step in the pipeline DAG. It processes data as part of the
                  {' '}{pipeline.name} pipeline.
                </p>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
