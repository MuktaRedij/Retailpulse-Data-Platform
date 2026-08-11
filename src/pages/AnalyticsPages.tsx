import { useState } from 'react';
import {
  BarChart3, Download, Filter, IndianRupee, ShoppingBag, Receipt, TrendingUp,
  Users, UserCheck, Repeat, UserPlus, Heart, Sparkles, Package, Award, AlertTriangle,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { PageHeader } from '@/components/common/PageHeader';
import { KpiCard } from '@/components/common/KpiCard';
import { ChartCard } from '@/components/common/ChartCard';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useFetch } from '@/hooks/useFetch';
import { getSalesAnalytics, getCustomerAnalytics, getProductAnalytics } from '@/services/analyticsService';
import { downloadCSV, formatCurrency, formatNumberFull, formatTrend } from '@/lib/utils';
import type { KpiMetric } from '@/types';

const iconMap: Record<string, typeof IndianRupee> = {
  IndianRupee, ShoppingBag, Receipt, TrendingUp, Users, UserCheck, Repeat, UserPlus,
  Heart, Sparkles, Package, Award, AlertTriangle,
};

const colors = [
  'hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))',
  'hsl(var(--chart-4))', 'hsl(var(--chart-5))', 'hsl(var(--chart-6))',
];

function MetricGrid({ metrics }: { metrics: KpiMetric[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
      {metrics.map((metric) => {
        const Icon = iconMap[metric.icon] || BarChart3;
        return <KpiCard key={metric.id} {...metric} icon={<Icon className="h-5 w-5" />} />;
      })}
    </div>
  );
}

export function SalesAnalyticsPage() {
  const { data, loading } = useFetch(() => getSalesAnalytics(), []);
  const [region, setRegion] = useState('all');

  if (loading || !data) return <LoadingState />;

  const exportReport = () => {
    downloadCSV(
      'retailpulse-sales-report.csv',
      data.topProducts.map((p) => ({
        product: p.name,
        category: p.category,
        units_sold: p.unitsSold,
        revenue: p.revenue,
        growth: `${p.growth}%`,
      })),
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Analytics"
        subtitle="Explore revenue performance, order trends, and commercial drivers."
        actions={
          <Button onClick={exportReport}>
            <Download className="mr-1.5 h-4 w-4" />
            Export Report
          </Button>
        }
      />

      <MetricGrid metrics={data.kpis} />

      <div className="flex flex-wrap gap-2">
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-36">
            <Filter className="mr-1.5 h-4 w-4" />
            <SelectValue placeholder="Region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            <SelectItem value="West">West</SelectItem>
            <SelectItem value="North">North</SelectItem>
            <SelectItem value="South">South</SelectItem>
            <SelectItem value="East">East</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="all">
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {data.revenueByCategory.map((x) => (
              <SelectItem key={x.name} value={x.name}>{x.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Revenue Trend" subtitle="Monthly revenue">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => formatCurrency(v)} tick={{ fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Line dataKey="revenue" name="Revenue" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Revenue by Category">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tickFormatter={(v) => formatCurrency(v)} tick={{ fontSize: 10 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Revenue" radius={[4, 4, 0, 0]}>
                  {data.revenueByCategory.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Revenue by Region">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueByRegion} layout="vertical">
                <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Revenue" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Revenue by Payment Method">
          <div className="flex h-56 items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.revenueByPaymentMethod} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                  {data.revenueByPaymentMethod.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-border p-4">
            <h2 className="font-semibold">Top Products</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Units Sold</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead className="pr-6">Growth</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topProducts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-6 font-medium">{p.name}</TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell>{formatNumberFull(p.unitsSold)}</TableCell>
                  <TableCell>{formatCurrency(p.revenue)}</TableCell>
                  <TableCell className={`pr-6 ${p.growth >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {formatTrend(p.growth)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function CustomerAnalyticsPage() {
  const { data, loading } = useFetch(() => getCustomerAnalytics(), []);

  if (loading || !data) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Analytics"
        subtitle="Understand customer growth, segments, retention, and lifetime value."
      />

      <MetricGrid metrics={data.kpis} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Customer Growth">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.customerGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip content={<ChartTooltip formatter="number" />} />
                <Line dataKey="total" name="Total Customers" stroke="hsl(var(--chart-1))" strokeWidth={2} />
                <Line dataKey="new" name="New Customers" stroke="hsl(var(--chart-2))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Customer Segments">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.segments} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>
                  {data.segments.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip formatter="number" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Geographic Distribution">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>City</TableHead>
                <TableHead>Customers</TableHead>
                <TableHead>Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.geographicDistribution.map((x) => (
                <TableRow key={x.city}>
                  <TableCell className="font-medium">{x.city}</TableCell>
                  <TableCell>{formatNumberFull(x.customers)}</TableCell>
                  <TableCell>{x.percentage}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ChartCard>

        <ChartCard title="Retention Trend">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.retentionTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis domain={[70, 95]} tick={{ fontSize: 10 }} />
                <Tooltip content={<ChartTooltip formatter="percent" />} />
                <Line dataKey="rate" name="Retention" stroke="hsl(var(--success))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-border p-4">
            <h2 className="font-semibold">Customer Directory</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Customer</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Segment</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Lifetime Spend</TableHead>
                <TableHead className="pr-6">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.customers.slice(0, 12).map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="pl-6 font-medium">{c.customerName}</TableCell>
                  <TableCell>{c.city}</TableCell>
                  <TableCell>{c.segment}</TableCell>
                  <TableCell>{c.totalOrders}</TableCell>
                  <TableCell>{formatCurrency(c.totalSpent)}</TableCell>
                  <TableCell className="pr-6">
                    <span className={c.status === 'Active' ? 'text-success' : 'text-muted-foreground'}>
                      {c.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function ProductAnalyticsPage() {
  const { data, loading } = useFetch(() => getProductAnalytics(), []);

  if (loading || !data) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Analytics"
        subtitle="Track product performance, profitability, and inventory signals."
      />

      <MetricGrid metrics={data.kpis} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Top Products by Revenue">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topByRevenue.slice(0, 6)} layout="vertical">
                <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Category Performance">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 9 }} />
                <YAxis tickFormatter={(v) => formatCurrency(v)} tick={{ fontSize: 10 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-border p-4">
            <h2 className="font-semibold">Product Performance</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Units Sold</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Growth</TableHead>
                <TableHead className="pr-6">Stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.products.slice(0, 15).map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-6 font-medium">{p.name}</TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell>{formatNumberFull(p.unitsSold)}</TableCell>
                  <TableCell>{formatCurrency(p.revenue)}</TableCell>
                  <TableCell className={p.growth >= 0 ? 'text-success' : 'text-destructive'}>
                    {formatTrend(p.growth)}
                  </TableCell>
                  <TableCell className="pr-6">
                    <span className={
                      p.stockStatus === 'In Stock' ? 'text-success'
                        : p.stockStatus === 'Low Stock' ? 'text-warning'
                          : 'text-destructive'
                    }>
                      {p.stockStatus}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
