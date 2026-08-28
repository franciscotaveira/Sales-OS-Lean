'use client';

import * as React from 'react';

import { cn } from '@/lib/utils/helpers';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Kanban, 
  Phone, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  Users,
  FileText,
  Bot,
  Webhook,
  ChevronDown
} from 'lucide-react';
import { useAuthStore } from '@/lib/store/useAuthStore';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Pipeline', href: '/pipeline', icon: Kanban, badge: 12 },
  { name: 'Ligações', href: '/calls', icon: Phone },
  { name: 'Inbox', href: '/inbox', icon: MessageSquare, badge: 3 },
  { name: 'Relatórios', href: '/reports', icon: BarChart3 },
  { name: 'Configurações', href: '/settings', icon: Settings, children: [
    { name: 'Geral', href: '/settings' },
    { name: 'Templates', href: '/settings/templates', icon: FileText },
    { name: 'IA Agent', href: '/settings/agent', icon: Bot },
    { name: 'Webhooks', href: '/settings/webhooks', icon: Webhook },
  ]},
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [collapsed, setCollapsed] = React.useState(false);
  
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-card border-r border-border transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className={cn('flex h-16 items-center justify-between px-4 border-b border-border', collapsed && 'justify-center')}>
          {!collapsed && (
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
                <span className="text-white font-bold text-sm">SV</span>
              </div>
              <span className="font-semibold text-slate-900 dark:text-slate-50">Sales OS</span>
            </Link>
          )}
          {collapsed && (
            <Link href="/dashboard" className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 mx-auto" title="Sales OS">
              <span className="text-white font-bold text-sm">SV</span>
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
              collapsed && 'mx-auto'
            )}
            aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1" role="navigation" aria-label="Navegação principal">
          {navigation.map((item) => {
            const isActive = pathname === item.href || Boolean(item.children && pathname.startsWith(item.href));
            const hasActiveChild = Boolean(item.children && item.children.some(child => pathname === child.href));
            
            if (item.children) {
              return (
                <CollapsibleNavItem
                  key={item.name}
                  item={item}
                  isActive={isActive || hasActiveChild}
                  collapsed={collapsed}
                  pathname={pathname}
                />
              );
            }
            
            return (
              <NavLink
                key={item.name}
                item={item}
                isActive={isActive}
                collapsed={collapsed}
              />
            );
          })}
        </nav>
        
        {/* User footer */}
        <div className={cn('p-4 border-t border-border', collapsed && 'px-2')}>
          {!collapsed && user && (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/30">
                <span className="text-brand-600 dark:text-brand-400 font-medium text-sm">
                  {user.name?.[0] || user.email[0].toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-50 truncate">
                  {user.name || 'Usuário'}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
          )}
          {collapsed && user && (
            <div className="flex items-center justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/30" title={user.name || 'Usuário'}>
                <span className="text-brand-600 dark:text-brand-400 font-medium text-sm">
                  {user.name?.[0] || user.email[0].toUpperCase()}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function NavLink({ item, isActive, collapsed }: { item: typeof navigation[0]; isActive: boolean; collapsed: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
        isActive
          ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50',
        collapsed && 'justify-center'
      )}
      title={collapsed ? item.name : undefined}
      aria-current={isActive ? 'page' : undefined}
    >
      <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
      {!collapsed && <span>{item.name}</span>}
      {item.badge && !collapsed && (
        <span className="ml-auto px-2 py-0.5 text-xs font-medium bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 rounded-full">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

function CollapsibleNavItem({ item, isActive, collapsed, pathname }: { item: typeof navigation[0]; isActive: boolean; collapsed: boolean; pathname: string }) {
  const [open, setOpen] = React.useState(isActive);
  
  React.useEffect(() => {
    setOpen(isActive);
  }, [isActive]);
  
  if (collapsed) {
    return (
      <Link
        href={item.href}
        className={cn(
          'flex items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50'
        )}
        title={item.name}
        aria-current={isActive ? 'page' : undefined}
      >
        <item.icon className="h-5 w-5" aria-hidden="true" />
      </Link>
    );
  }
  
  return (
    <div className="group">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50'
        )}
        aria-expanded={open}
      >
        <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
        <span>{item.name}</span>
        <ChevronDown className={cn('ml-auto h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-1 ml-8 space-y-1 border-l border-slate-200 dark:border-slate-700 pl-2">
          {item.children?.map((child) => {
            const childActive = pathname === child.href;
            return (
              <Link
                key={child.name}
                href={child.href}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors',
                  childActive
                    ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 font-medium'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50'
                )}
                aria-current={childActive ? 'page' : undefined}
              >
                {child.icon && <child.icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />}
                <span>{child.name}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
