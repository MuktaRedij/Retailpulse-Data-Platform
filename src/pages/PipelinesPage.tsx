import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, ChevronLeft, ChevronRight, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { useFetch } from '@/hooks/useFetch';
import { getPipelines } from '@/services/pipelineService';
import { relativeTime } from '@/lib/utils';
import { toast } from 'sonner';
import type { Pipeline, PipelineStatus, PipelineType } from '@/types';

const PAGE_SIZE = 8;

export function PipelinesPage() {
  const { data, loading } = useFetch(() => getPipelines(), []);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [newPipeline, setNewPipeline] = useState({ name: '', source: 'PostgreSQL', destination: 'BigQuery', type: 'Batch', schedule: '' });

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((p: Pipeline) => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (sourceFilter !== 'all' && p.source !== sourceFilter) return false;
      return true;
    });
  }, [data, search, statusFilter, typeFilter, sourceFilter]);

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (loading || !data) return <LoadingState />;

  const sources = [...new Set(data.map((p: Pipeline) => p.source))];

  const handleCreate = () => {
    toast.success(`Pipeline "${newPipeline.name || 'New Pipeline'}" created successfully`);
    setCreateOpen(false);
    setNewPipeline({ name: '', source: 'PostgreSQL', destination: 'BigQuery', type: 'Batch', schedule: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Pipelines"
        subtitle="Monitor and manage ETL/ELT data pipelines across the platform."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Create Pipeline
          </Button>
        }
      />

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card><CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10"><CheckCircle2 className="h-5 w-5 text-primary" /></div>
          <div><p className="text-xs text-muted-foreground">Total</p><p className="text-xl font-semibold">12</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10"><CheckCircle2 className="h-5 w-5 text-success" /></div>
          <div><p className="text-xs text-muted-foreground">Healthy</p><p className="text-xl font-semibold text-success">10</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10"><Loader2 className="h-5 w-5 text-info" /></div>
          <div><p className="text-xs text-muted-foreground">Running</p><p className="text-xl font-semibold text-info">1</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10"><XCircle className="h-5 w-5 text-destructive" /></div>
          <div><p className="text-xs text-muted-foreground">Failed</p><p className="text-xl font-semibold text-destructive">1</p></div>
        </CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search pipelines..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(0); }}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="SUCCESS">Success</SelectItem>
            <SelectItem value="RUNNING">Running</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
            <SelectItem value="WARNING">Warning</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(0); }}>
          <SelectTrigger className="w-32"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Batch">Batch</SelectItem>
            <SelectItem value="ELT">ELT</SelectItem>
            <SelectItem value="Streaming">Streaming</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={(v) => { setSourceFilter(v); setPage(0); }}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Source" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            {sources.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Pipeline Name</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Last Run</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="pr-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageData.map((p: Pipeline) => (
                <TableRow key={p.id} className="cursor-pointer" onClick={() => navigate(`/pipelines/${p.id}`)}>
                  <TableCell className="pl-4 font-medium text-foreground">{p.name}</TableCell>
                  <TableCell className="text-muted-foreground">{p.source}</TableCell>
                  <TableCell className="text-muted-foreground">{p.destination}</TableCell>
                  <TableCell className="text-muted-foreground">{p.type}</TableCell>
                  <TableCell className="text-muted-foreground">{p.schedule}</TableCell>
                  <TableCell className="text-muted-foreground">{relativeTime(p.lastRun)}</TableCell>
                  <TableCell className="text-muted-foreground">{p.duration}</TableCell>
                  <TableCell className="pr-4"><StatusBadge status={p.status} /></TableCell>
                </TableRow>
              ))}
              {pageData.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No pipelines found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">Page {page + 1} of {pageCount}</span>
            <Button variant="outline" size="icon" onClick={() => setPage(Math.min(pageCount - 1, page + 1))} disabled={page >= pageCount - 1}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create Pipeline Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Pipeline</DialogTitle>
            <DialogDescription>Configure a new data pipeline. This is a UI-only preview.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Pipeline Name</Label>
              <Input placeholder="e.g. Inventory Sync" value={newPipeline.name} onChange={(e) => setNewPipeline({ ...newPipeline, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Source</Label>
                <Select value={newPipeline.source} onValueChange={(v) => setNewPipeline({ ...newPipeline, source: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PostgreSQL">PostgreSQL</SelectItem>
                    <SelectItem value="MySQL">MySQL</SelectItem>
                    <SelectItem value="Shopify API">Shopify API</SelectItem>
                    <SelectItem value="REST API">REST API</SelectItem>
                    <SelectItem value="Google Cloud Storage">GCS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Destination</Label>
                <Select value={newPipeline.destination} onValueChange={(v) => setNewPipeline({ ...newPipeline, destination: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BigQuery">BigQuery</SelectItem>
                    <SelectItem value="Google Cloud Storage">GCS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={newPipeline.type} onValueChange={(v) => setNewPipeline({ ...newPipeline, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Batch">Batch</SelectItem>
                    <SelectItem value="ELT">ELT</SelectItem>
                    <SelectItem value="Streaming">Streaming</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Schedule</Label>
                <Input placeholder="e.g. Every 1 hour" value={newPipeline.schedule} onChange={(e) => setNewPipeline({ ...newPipeline, schedule: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create Pipeline</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
