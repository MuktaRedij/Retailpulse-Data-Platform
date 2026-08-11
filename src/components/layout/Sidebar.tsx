import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  GitBranch,
  ShieldCheck,
  Boxes,
  Workflow,
  BarChart3,
  Users,
  Package,
  Sparkles,
  ScrollText,
  Settings,
  ChevronLeft,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', path: '/', icon: LayoutDashboard }],
  },
  {
    title: 'Data Engineering',
    items: [
      { label: 'Data Sources', path: '/data-sources', icon: Database },
      { label: 'Pipelines', path: '/pipelines', icon: GitBranch },
      { label: 'Data Quality', path: '/data-quality', icon: ShieldCheck },
      { label: 'Data Models', path: '/data-models', icon: Boxes },
      { label: 'Data Lineage', path: '/data-lineage', icon: Workflow },
    ],
  },
  {
    title: 'Analytics',
    items: [
      { label: 'Sales Analytics', path: '/analytics/sales', icon: BarChart3 },
      { label: 'Customer Analytics', path: '/analytics/customers', icon: Users },
      { label: 'Product Analytics', path: '/analytics/products', icon: Package },
    ],
  },
  {
    title: 'AI',
    items: [{ label: 'AI Insights', path: '/ai-insights', icon: Sparkles }],
  },
  {
    title: 'System',
    items: [
      { label: 'Activity Logs', path: '/activity', icon: ScrollText },
      { label: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 lg:static lg:z-auto',
          collapsed ? 'w-16' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-info to-primary">
            <Zap className="h-5 w-5 text-white" fill="white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold tracking-tight text-sidebar-foreground">
                RetailPulse
              </span>
              <span className="text-[11px] text-sidebar-muted">
                Cloud Data Platform
              </span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-3">
          {navSections.map((section) => (
            <div key={section.title} className="mb-4">
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted">
                  {section.title}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path ||
                    (item.path !== '/' && location.pathname.startsWith(item.path));
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onMobileClose}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-sidebar-accent text-white'
                          : 'text-sidebar-muted hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                        collapsed && 'justify-center px-2',
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" style={{ width: '1.125rem', height: '1.125rem' }} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-sidebar-border px-4 py-3">
          {!collapsed ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-sidebar-foreground">
                  RetailPulse
                </span>
                <span className="text-[11px] text-sidebar-muted">v1.0.0</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-warning" />
                <span className="text-[11px] text-sidebar-muted">
                  Environment: <span className="font-medium text-warning">DEV</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />
            </div>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          className="absolute -right-3 top-20 hidden h-6 w-6 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-transform hover:shadow-md lg:flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            className={cn('h-3.5 w-3.5 text-muted-foreground transition-transform', collapsed && 'rotate-180')}
          />
        </button>
      </aside>
    </>
  );
}
