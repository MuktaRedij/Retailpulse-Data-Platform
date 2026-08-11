import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ComposedChart,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Receipt,
  GitBranch,
  ShieldCheck,
  RefreshCw,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { KpiCard } from '@/components/common/KpiCard';
import { ChartCard } from '@/components/common/ChartCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useFetch } from '@/hooks/useFetch';
import { getDashboardMetrics } from '@/services/dashboardService';
import { formatCurrency, formatNumber, formatTrend, relativeTime } from '@/lib/utils';
import type { TimeSeriesPoint } from '@/types';

const iconMap = {
  IndianRupee: IndianRupee,
  ShoppingBag: ShoppingBag,
  Users: Users,
  Receipt: Receipt,
  GitBranch: GitBranch,
  ShieldCheck: ShieldCheck,
};

const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--chart-6))',
];

export function DashboardPage() {
  const { data, loading } = useFetch(() => getDashboardMetrics(), []);
  const navigate = useNavigate();
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [regionFilter, setRegionFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');

  const series = useMemo(() => {
    if (!data) return [];
    return data.revenueSeries[granularity];
  }, [data, granularity]);

  if (loading || !data) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="RetailPulse Overview"
        subtitle="Monitor your data platform, business performance, and data quality in one place."
        actions={
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <RefreshCw className="h-4 w-4" />
            <span>Last refreshed: {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {data.kpis.map((kpi) => {
          const Icon = iconMap[kpi.icon as keyof typeof iconMap] || IndianRupee;
          return (
            <KpiCard
              key={kpi.id}
              label={kpi.label}
              value={kpi.value}
              trend={kpi.trend}
              trendLabel={kpi.trendLabel}
              icon={<Icon className="h-5 w-5" />}
              sparkline={kpi.sparkline}
              accent={kpi.accent}
            />
          );
        })}
      </div>

      {/* Revenue & Orders Chart */}
      <ChartCard
        title="Revenue & Orders"
        subtitle="Combined view of revenue and order volume over time"
        actions={
          <div className="flex items-center gap-2">
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="h-8 w-28 text-xs">
                <SelectValue placeholder="Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                <SelectItem value="west">West</SelectItem>
                <SelectItem value="north">North</SelectItem>
                <SelectItem value="south">South</SelectItem>
                <SelectItem value="east">East</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-8 w-28 text-xs">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="electronics">Electronics</SelectItem>
                <SelectItem value="fashion">Fashion</SelectItem>
                <SelectItem value="home">Home & Living</SelectItem>
                <SelectItem value="sports">Sports</SelectItem>
                <SelectItem value="beauty">Beauty</SelectItem>
                <SelectItem value="grocery">Grocery</SelectItem>
              </SelectContent>
            </Select>
            <Select value={channelFilter} onValueChange={setChannelFilter}>
              <SelectTrigger className="h-8 w-28 text-xs">
                <SelectValue placeholder="Channel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Channels</SelectItem>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="store">Store</SelectItem>
                <SelectItem value="mobile">Mobile</SelectItem>
              </SelectContent>
            </Select>
            <Tabs value={granularity} onValueChange={(v) => setGranularity(v as typeof granularity)}>
              <TabsList className="h-8">
                <TabsTrigger value="daily" className="text-xs">Daily</TabsTrigger>
                <TabsTrigger value="weekly" className="text-xs">Weekly</TabsTrigger>
                <TabsTrigger value="monthly" className="text-xs">Monthly</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        }
      >
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={series} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCurrency(v)}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatNumber(v)}
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: 12 }}
                iconType="circle"
              />
              <Bar yAxisId="left" dataKey="revenue" name="Revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} barSize={granularity === 'monthly' ? 30 : 12} />
              <Line yAxisId="right" type="monotone" dataKey="orders" name="Orders" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        {/* Insight */}
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-info/20 bg-info/5 px-4 py-3">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-info" />
          <p className="text-sm text-foreground">{data.insight}</p>
        </div>
      </ChartCard>

      {/* Sales Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Revenue by Category" subtitle="Distribution across product categories">
          <div className="flex items-center gap-4">
            <div className="h-56 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.revenueByCategory}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {data.revenueByCategory.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {data.revenueByCategory.map((cat, i) => (
                <div key={cat.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                    <span className="text-foreground">{cat.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-medium text-foreground">{formatCurrency(cat.value)}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{cat.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Revenue by Region" subtitle="Geographic distribution of revenue">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueByRegion} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v)} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--foreground))' }} tickLine={false} axisLine={false} width={50} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Revenue" radius={[0, 4, 4, 0]} barSize={24}>
                  {data.revenueByRegion.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {data.revenueByRegion.map((region, i) => (
              <div key={region.name} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-xs font-medium text-muted-foreground">{region.name}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-foreground">{formatCurrency(region.value)}</p>
                <p className="text-xs text-muted-foreground">{region.percentage}%</p>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Pipeline Health */}
      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div>
            <CardTitle className="text-base font-semibold">Data Pipeline Health</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">Real-time status of all data pipelines</p>
          </div>
          <div className="flex items-center gap-3">
            <PipelineStat icon={<CheckCircle2 className="h-4 w-4 text-success" />} label="Healthy" value={data.pipelineSummary.healthy} total={data.pipelineSummary.total} color="text-success" />
            <PipelineStat icon={<Loader2 className="h-4 w-4 text-info" />} label="Running" value={data.pipelineSummary.running} total={data.pipelineSummary.total} color="text-info" />
            <PipelineStat icon={<XCircle className="h-4 w-4 text-destructive" />} label="Failed" value={data.pipelineSummary.failed} total={data.pipelineSummary.total} color="text-destructive" />
            <Button variant="outline" size="sm" onClick={() => navigate('/pipelines')}>
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pipeline</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Last Run</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.pipelines.slice(0, 10).map((p) => (
                <TableRow
                  key={p.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/pipelines/${p.id}`)}
                >
                  <TableCell className="font-medium text-foreground">{p.name}</TableCell>
                  <TableCell className="text-muted-foreground">{p.source}</TableCell>
                  <TableCell className="text-muted-foreground">{p.destination}</TableCell>
                  <TableCell className="text-muted-foreground">{p.schedule}</TableCell>
                  <TableCell className="text-muted-foreground">{relativeTime(p.lastRun)}</TableCell>
                  <TableCell className="text-muted-foreground">{p.duration}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function PipelineStat({ icon, label, value, total, color }: { icon: React.ReactNode; label: string; value: number; total: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={`text-sm font-semibold ${color}`}>{value} <span className="text-xs font-normal text-muted-foreground">/ {total}</span></span>
      </div>
    </div>
  );
}
