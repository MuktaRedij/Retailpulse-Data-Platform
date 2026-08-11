import { useState, useRef, useEffect, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Bell,
  ChevronRight,
  Menu,
  Calendar,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { searchAll } from '@/services/searchService';
import type { SearchResult } from '@/types';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onRefresh: () => void;
  refreshing: boolean;
  lastRefreshed: Date;
  onMobileMenu: () => void;
}

const routeLabels: Record<string, string> = {
  '': 'Dashboard',
  'data-sources': 'Data Sources',
  pipelines: 'Pipelines',
  'data-quality': 'Data Quality',
  'data-models': 'Data Models',
  'data-lineage': 'Data Lineage',
  analytics: 'Analytics',
  sales: 'Sales Analytics',
  customers: 'Customer Analytics',
  products: 'Product Analytics',
  'ai-insights': 'AI Insights',
  activity: 'Activity Logs',
  settings: 'Settings',
};

function buildBreadcrumb(pathname: string): string[] {
  const parts = pathname.split('/').filter(Boolean);
  const crumbs: string[] = ['RetailPulse'];
  for (const part of parts) {
    const label = routeLabels[part] || part;
    crumbs.push(label);
  }
  return crumbs;
}

const dateRanges = [
  { label: 'Last 24 hours', value: '24h' },
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
  { label: 'Last 12 months', value: '12m' },
  { label: 'Year to date', value: 'ytd' },
];

export function Header({ onRefresh, refreshing, lastRefreshed, onMobileMenu }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedRange, setSelectedRange] = useState('30d');
  const searchRef = useRef<HTMLDivElement>(null);
  const crumbs = buildBreadcrumb(location.pathname);

  useEffect(() => {
    setSearchResults(searchAll(searchQuery));
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const groupedResults = searchResults.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.category]) acc[r.category] = [];
    acc[r.category].push(r);
    return acc;
  }, {});

  const notifications = [
    { id: 1, title: 'Returns Processing failed', description: 'Pipeline PL-012 encountered an error', time: '2h ago', severity: 'error' },
    { id: 2, title: 'Data quality warning', description: 'Payment amount validation failed for 42 rows', time: '4h ago', severity: 'warning' },
    { id: 3, title: 'Pipeline completed', description: 'Order Ingestion processed 24,821 records', time: '4h ago', severity: 'success' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur lg:px-6">
      {/* Mobile menu */}
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMobileMenu} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </Button>

      {/* Breadcrumb */}
      <nav className="hidden items-center gap-1.5 text-sm md:flex" aria-label="Breadcrumb">
        {crumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
            <span
              className={cn(
                i === crumbs.length - 1 ? 'font-medium text-foreground' : 'text-muted-foreground',
              )}
            >
              {crumb}
            </span>
          </span>
        ))}
      </nav>

      {/* Search */}
      <div ref={searchRef} className="relative ml-auto w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search pipelines, tables, sources..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          className="pl-9 pr-4"
          aria-label="Global search"
        />
        {searchFocused && searchQuery && (
          <div className="absolute top-full mt-2 max-h-96 w-full overflow-y-auto rounded-lg border border-border bg-popover shadow-lg scrollbar-thin">
            {searchResults.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                No results found for &quot;{searchQuery}&quot;
              </p>
            ) : (
              Object.entries(groupedResults).map(([category, items]) => (
                <div key={category} className="py-1">
                  <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {category}
                  </p>
                  {items.map((item, i) => (
                    <button
                      key={`${item.path}-${i}`}
                      onClick={() => {
                        navigate(item.path);
                        setSearchQuery('');
                        setSearchFocused(false);
                      }}
                      className="flex w-full items-start gap-3 px-3 py-2 text-left hover:bg-accent"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Date Range Picker */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="hidden gap-2 sm:flex">
            <Calendar className="h-4 w-4" />
            {dateRanges.find((r) => r.value === selectedRange)?.label || 'Date Range'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>Date Range</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {dateRanges.map((range) => (
            <DropdownMenuItem
              key={range.value}
              onClick={() => setSelectedRange(range.value)}
              className="flex items-center justify-between"
            >
              {range.label}
              {selectedRange === range.value && <Check className="h-4 w-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Refresh */}
      <Button
        variant="outline"
        size="icon"
        onClick={onRefresh}
        disabled={refreshing}
        aria-label="Refresh data"
        title={`Last refreshed: ${lastRefreshed.toLocaleTimeString('en-IN')}`}
      >
        <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
      </Button>

      {/* Notifications */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="relative" aria-label="Notifications">
            <Bell className="h-4 w-4" />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel className="flex items-center justify-between">
            Notifications
            <Badge variant="secondary" className="text-xs">{notifications.length} new</Badge>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {notifications.map((n) => (
            <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-1 py-2">
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-medium text-foreground">{n.title}</span>
                <span className="text-xs text-muted-foreground">{n.time}</span>
              </div>
              <span className="text-xs text-muted-foreground">{n.description}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* User Avatar */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg border border-border p-1 pr-2 hover:bg-accent" aria-label="User menu">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary text-xs font-medium text-primary-foreground">
                DE
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-left lg:block">
              <p className="text-xs font-medium text-foreground">Data Engineer</p>
              <p className="text-[11px] text-muted-foreground">admin@retailpulse.in</p>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Profile</DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate('/settings')}>Settings</DropdownMenuItem>
          <DropdownMenuItem>API Keys</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive">Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

export type { ReactNode };
