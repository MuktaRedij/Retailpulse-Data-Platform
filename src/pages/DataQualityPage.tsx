import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { ShieldCheck, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ChartCard } from '@/components/common/ChartCard';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { LoadingState } from '@/components/common/LoadingState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { useFetch } from '@/hooks/useFetch';
import { getDataQuality } from '@/services/dataQualityService';
import { formatDateTime, formatTrend } from '@/lib/utils';
import type { DataQualityCheck } from '@/types';

const severityColors: Record<string, 'destructive' | 'secondary'> = {
  High: 'destructive',
  Medium: 'secondary',
  Low: 'secondary',
};

export function DataQualityPage() {
  const { data, loading } = useFetch(() => getDataQuality(), []);
  const [selectedCheck, setSelectedCheck] = useState<DataQualityCheck | null>(null);

  if (loading || !data) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader title="Data Quality" subtitle="Monitor data quality across all datasets and pipelines." />

      {/* Overall Score */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center justify-center p-6">
            <div className="relative flex h-40 w-40 items-center justify-center">
              <svg className="h-40 w-40 -rotate-90" viewBox="0 0 144 144">
                <circle cx="72" cy="72" r="64" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                <circle
                  cx="72" cy="72" r="64" fill="none" stroke="hsl(var(--success))" strokeWidth="10"
                  strokeDasharray={`${(data.overallScore / 100) * 402} 402`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <ShieldCheck className="mb-1 h-6 w-6 text-success" />
                <span className="text-3xl font-bold text-foreground">{data.overallScore}%</span>
                <span className="text-xs text-muted-foreground">Overall Score</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              <ArrowUpRight className="h-4 w-4 text-success" />
              <span className="text-sm font-medium text-success">{formatTrend(data.change)}</span>
              <span className="text-sm text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>

        {/* Quality Metric Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
          {data.metrics.map((metric) => (
            <Card key={metric.name}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-foreground">{metric.name}</h3>
                  <span className={`flex items-center gap-0.5 text-xs font-medium ${metric.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {metric.change >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {formatTrend(metric.change)}
                  </span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-foreground">{metric.score}%</p>
                <Progress value={metric.score} className="mt-3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quality Trend */}
      <ChartCard title="Data Quality Trend" subtitle="Overall quality score over the last 30 days">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.trend} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="qualityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[90, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip formatter="percent" />} />
              <Area type="monotone" dataKey="score" name="Quality Score" stroke="hsl(var(--success))" strokeWidth={2} fill="url(#qualityGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Failed Checks */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Failed Quality Checks</CardTitle>
          <Badge variant="destructive">{data.failedChecks.length} issues</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Check Name</TableHead>
                <TableHead>Dataset</TableHead>
                <TableHead>Failed Rows</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Last Checked</TableHead>
                <TableHead className="pr-6"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.failedChecks.map((check) => (
                <TableRow key={check.id} className="cursor-pointer" onClick={() => setSelectedCheck(check)}>
                  <TableCell className="pl-6 font-medium text-foreground">{check.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{check.dataset}</TableCell>
                  <TableCell className="text-muted-foreground">{check.failedRows}</TableCell>
                  <TableCell>
                    <Badge variant={severityColors[check.severity]}>
                      {check.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(check.lastChecked)}</TableCell>
                  <TableCell className="pr-6"><AlertTriangle className="h-4 w-4 text-muted-foreground" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Details Sheet */}
      <Sheet open={!!selectedCheck} onOpenChange={(open) => !open && setSelectedCheck(null)}>
        <SheetContent className="w-96 sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{selectedCheck?.name}</SheetTitle>
            <SheetDescription>Quality check details</SheetDescription>
          </SheetHeader>
          {selectedCheck && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Severity</span>
                <Badge variant={severityColors[selectedCheck.severity]}>
                  {selectedCheck.severity}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Dataset</span>
                <span className="font-mono text-sm text-foreground">{selectedCheck.dataset}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Failed Rows</span>
                <span className="text-sm font-semibold text-destructive">{selectedCheck.failedRows}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Checked</span>
                <span className="text-sm text-foreground">{formatDateTime(selectedCheck.lastChecked)}</span>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Description</p>
                <p className="text-sm text-foreground">{selectedCheck.description}</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Validation Rule</p>
                <code className="text-xs text-foreground">{selectedCheck.rule}</code>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
