import { useState } from 'react';
import {
  Database,
  ShoppingCart,
  Cloud,
  BarChart3,
  FileSpreadsheet,
  Plus,
  Eye,
  Plug,
  Settings,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useFetch } from '@/hooks/useFetch';
import { getDataSources, testDataConnection } from '@/services/dataSourceService';
import { formatNumberFull, relativeTime } from '@/lib/utils';
import { toast } from 'sonner';
import type { DataSource } from '@/types';

const iconMap: Record<string, typeof Database> = {
  Database,
  ShoppingCart,
  Cloud,
  BarChart3,
  FileSpreadsheet,
};

export function DataSourcesPage() {
  const { data, loading } = useFetch(() => getDataSources(), []);
  const [addOpen, setAddOpen] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [newSource, setNewSource] = useState({ name: '', type: 'PostgreSQL', host: '', database: '' });

  if (loading || !data) return <LoadingState />;

  const handleTest = async (id: string) => {
    setTesting(id);
    try {
      const result = await testDataConnection(id);
      toast.success(result.message);
    } catch {
      toast.error('Connection test failed');
    } finally {
      setTesting(null);
    }
  };

  const handleAdd = () => {
    toast.success(`Data source "${newSource.name || newSource.type}" added successfully`);
    setAddOpen(false);
    setNewSource({ name: '', type: 'PostgreSQL', host: '', database: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Sources"
        subtitle="Manage and monitor connected data sources."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Data Source
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.map((source: DataSource) => {
          const Icon = iconMap[source.icon] || Database;
          return (
            <Card key={source.id} className="transition-shadow hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{source.name}</h3>
                      <p className="text-xs text-muted-foreground">{source.type}</p>
                    </div>
                  </div>
                  <StatusBadge status={source.status} />
                </div>

                <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{source.description}</p>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Records</p>
                    <p className="text-sm font-medium text-foreground">
                      {source.recordCount > 0 ? formatNumberFull(source.recordCount) : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Last Sync</p>
                    <p className="text-sm font-medium text-foreground">{relativeTime(source.lastSync)}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleTest(source.id)}
                    disabled={testing === source.id}
                  >
                    {testing === source.id ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plug className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    Test
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Settings className="mr-1.5 h-3.5 w-3.5" />
                    Configure
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Data Source</DialogTitle>
            <DialogDescription>Connect a new data source to the RetailPulse platform.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Source Type</Label>
              <Select value={newSource.type} onValueChange={(v) => setNewSource({ ...newSource, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PostgreSQL">PostgreSQL</SelectItem>
                  <SelectItem value="MySQL">MySQL</SelectItem>
                  <SelectItem value="REST API">REST API</SelectItem>
                  <SelectItem value="CSV">CSV Upload</SelectItem>
                  <SelectItem value="Google Cloud Storage">Google Cloud Storage</SelectItem>
                  <SelectItem value="BigQuery">BigQuery</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Connection Name</Label>
              <Input
                placeholder="e.g. Production PostgreSQL"
                value={newSource.name}
                onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Host / URL</Label>
              <Input
                placeholder="e.g. pg.retailpulse.internal:5432"
                value={newSource.host}
                onChange={(e) => setNewSource({ ...newSource, host: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Database / Bucket / Dataset</Label>
              <Input
                placeholder="e.g. retail_ops"
                value={newSource.database}
                onChange={(e) => setNewSource({ ...newSource, database: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd}>
              <CheckCircle2 className="mr-1.5 h-4 w-4" />
              Add Source
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
