import { useState } from 'react';
import { Table as TableIcon, Key, ArrowRight, ArrowDown } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingState } from '@/components/common/LoadingState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { useFetch } from '@/hooks/useFetch';
import { getDataModels } from '@/services/analyticsService';
import { formatNumberFull } from '@/lib/utils';
import type { ModelTable } from '@/types';

export function DataModelsPage() {
  const { data, loading } = useFetch(() => getDataModels(), []);
  const [selectedTable, setSelectedTable] = useState<ModelTable | null>(null);

  if (loading || !data) return <LoadingState />;

  const factTable = data.tables.find((t) => t.type === 'Fact');
  const dimTables = data.tables.filter((t) => t.type === 'Dimension');

  const positionMap: Record<string, string> = {
    dim_customer: 'top',
    dim_product: 'left',
    dim_date: 'right',
    dim_payment: 'bottom',
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Data Models" subtitle="Explore the retail analytics star schema and data warehouse model." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{data.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{data.description}</p>
        </CardHeader>
        <CardContent>
          {/* Star Schema Visualization */}
          <div className="relative flex flex-col items-center py-8">
            {/* Top dimension */}
            {dimTables.filter((t) => positionMap[t.id] === 'top').map((t) => (
              <DimTableCard key={t.id} table={t} onClick={() => setSelectedTable(t)} />
            ))}
            <Connector direction="vertical" />

            {/* Middle row: left dim, fact, right dim */}
            <div className="flex items-center gap-8">
              <div className="flex flex-col items-center">
                {dimTables.filter((t) => positionMap[t.id] === 'left').map((t) => (
                  <DimTableCard key={t.id} table={t} onClick={() => setSelectedTable(t)} />
                ))}
              </div>
              <Connector direction="horizontal" />
              {factTable && <FactTableCard table={factTable} onClick={() => setSelectedTable(factTable)} />}
              <Connector direction="horizontal" />
              <div className="flex flex-col items-center">
                {dimTables.filter((t) => positionMap[t.id] === 'right').map((t) => (
                  <DimTableCard key={t.id} table={t} onClick={() => setSelectedTable(t)} />
                ))}
              </div>
            </div>

            <Connector direction="vertical" />
            {dimTables.filter((t) => positionMap[t.id] === 'bottom').map((t) => (
              <DimTableCard key={t.id} table={t} onClick={() => setSelectedTable(t)} />
            ))}
          </div>

          {/* Relationships */}
          <div className="mt-6 border-t border-border pt-6">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Relationships</h3>
            <div className="flex flex-wrap gap-2">
              {data.relationships.map((rel, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-1.5">
                  <span className="font-mono text-xs text-foreground">{rel.from}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span className="font-mono text-xs text-foreground">{rel.to}</span>
                  <Badge variant="secondary" className="text-xs">{rel.cardinality}</Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Details Sheet */}
      <Sheet open={!!selectedTable} onOpenChange={(open) => !open && setSelectedTable(null)}>
        <SheetContent className="w-96 sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <TableIcon className="h-4 w-4" />
              {selectedTable?.name}
            </SheetTitle>
            <SheetDescription>{selectedTable?.description}</SheetDescription>
          </SheetHeader>
          {selectedTable && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Type:</span>
                  <Badge variant={selectedTable.type === 'Fact' ? 'default' : 'secondary'}>
                    {selectedTable.type} Table
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Rows:</span>
                  <span className="text-sm font-medium text-foreground">{formatNumberFull(selectedTable.rows)}</span>
                </div>
              </div>
              <ScrollArea className="h-80 rounded-lg border border-border">
                <table className="w-full">
                  <thead className="sticky top-0 bg-muted/50">
                    <tr className="border-b border-border">
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Column</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedTable.columns.map((col) => (
                      <tr key={col.name} className="border-b border-border/50">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-1.5">
                            {col.isKey && <Key className="h-3 w-3 text-warning" />}
                            <span className="font-mono text-xs text-foreground">{col.name}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{col.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollArea>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FactTableCard({ table, onClick }: { table: ModelTable; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-56 rounded-lg border-2 border-primary bg-primary/5 p-4 text-left transition-all hover:border-primary/60 hover:shadow-md"
    >
      <div className="flex items-center gap-2">
        <TableIcon className="h-4 w-4 text-primary" />
        <span className="font-mono text-sm font-semibold text-primary">{table.name}</span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <Badge variant="default" className="text-xs">Fact Table</Badge>
        <span className="text-xs text-muted-foreground">{formatNumberFull(table.rows)} rows</span>
      </div>
      <div className="mt-3 space-y-0.5">
        {table.columns.slice(0, 5).map((col) => (
          <div key={col.name} className="flex items-center gap-1.5 text-xs">
            {col.isKey && <Key className="h-2.5 w-2.5 text-warning" />}
            <span className="font-mono text-muted-foreground">{col.name}</span>
          </div>
        ))}
        {table.columns.length > 5 && <span className="text-xs text-muted-foreground">+{table.columns.length - 5} more</span>}
      </div>
    </button>
  );
}

function DimTableCard({ table, onClick }: { table: ModelTable; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-48 rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-primary/40 hover:shadow-sm"
    >
      <div className="flex items-center gap-2">
        <TableIcon className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-mono text-xs font-semibold text-foreground">{table.name}</span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <Badge variant="secondary" className="text-xs">Dimension</Badge>
        <span className="text-xs text-muted-foreground">{formatNumberFull(table.rows)} rows</span>
      </div>
      <div className="mt-2 space-y-0.5">
        {table.columns.slice(0, 3).map((col) => (
          <div key={col.name} className="flex items-center gap-1.5 text-xs">
            {col.isKey && <Key className="h-2.5 w-2.5 text-warning" />}
            <span className="font-mono text-muted-foreground">{col.name}</span>
          </div>
        ))}
        {table.columns.length > 3 && <span className="text-xs text-muted-foreground">+{table.columns.length - 3} more</span>}
      </div>
    </button>
  );
}

function Connector({ direction }: { direction: 'vertical' | 'horizontal' }) {
  if (direction === 'vertical') return <ArrowDown className="my-1 h-4 w-4 text-muted-foreground" />;
  return <ArrowRight className="h-4 w-4 text-muted-foreground" />;
}
