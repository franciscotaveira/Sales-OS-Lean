'use client';

import * as React from 'react';

import { cn } from '@/lib/utils/helpers';
import { useTheme } from 'next-themes';
import { Bell, Search, Sun, Moon, Monitor, LogOut, User, Cog, HelpCircle } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { Avatar, AvatarGroup } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/DropdownMenu';
import { Input } from '@/components/ui/Input';
import { Separator } from '@/components/ui/Separator';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function Header() {
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  
  const notifications = [
    { id: '1', title: 'Novo lead: Maria Silva', description: 'Veio do Instagram Ads', time: '2 min atrás', read: false },
    { id: '2', title: 'Template aprovado', description: 'agendamento_confirmado', time: '15 min atrás', read: false },
    { id: '3', title: 'Ligação finalizada', description: 'João Santos - 5min 23s', time: '1h atrás', read: true },
    { id: '4', title: 'Webhook processado', description: 'MESSAGE_RECEIVED', time: '3h atrás', read: true },
  ];
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' });
  };
  
  return (
    <header className="sticky top-0 z-30 h-16 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="flex h-full items-center justify-between px-4">
        {/* Left: Mobile menu toggle + Search */}
        <div className="flex items-center gap-4">
          <button
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Abrir menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div className="hidden sm:block w-72">
            <Input
              placeholder="Buscar leads, ligações, templates... (Cmd+K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
                }
              }}
              leftIcon={<Search className="h-4 w-4" />}
              className="bg-slate-50 dark:bg-slate-800/50 border-transparent hover:border-slate-200 dark:hover:border-slate-700"
            />
          </div>
        </div>
        
        {/* Center: Page title (mobile only) */}
        <div className="flex lg:hidden flex-1 justify-center">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Sales OS Lean</h1>
        </div>
        
        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          
          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  'relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
                  unreadCount > 0 && 'text-brand-600'
                )}
                aria-label={`Notificações${unreadCount > 0 ? ` (${unreadCount} novas)` : ''}`}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-medium text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 dark:text-slate-50">Notificações</h3>
                {unreadCount > 0 && (
                  <button className="text-xs text-brand-600 hover:underline">Marcar todas como lidas</button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    className={cn(
                      'w-full p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 border-b border-border last:border-0 transition-colors',
                      !notification.read && 'bg-slate-50 dark:bg-slate-800/30'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'flex-shrink-0 h-2 w-2 mt-2 rounded-full',
                        !notification.read && 'bg-brand-600',
                        notification.read && 'bg-slate-300 dark:bg-slate-600'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm font-medium', !notification.read && 'font-semibold')}>
                          {notification.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {notification.description}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">{notification.time}</p>
                      </div>
                    </div>
                  </button>
                ))}
                {notifications.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    Nenhuma notificação
                  </div>
                )}
              </div>
              <div className="p-2 border-t border-border">
                <button className="w-full text-sm text-brand-600 hover:text-brand-700 py-2">
                  Ver todas as notificações
                </button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <Avatar 
                  src={session?.user?.image} 
                  name={session?.user?.name || 'Usuário'} 
                  size="sm" 
                  status="online" 
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="p-2 border-b border-border">
                <div className="px-3 py-2">
                  <p className="font-medium text-sm text-slate-900 dark:text-slate-50">
                    {session?.user?.name || 'Usuário'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{session?.user?.email}</p>
                </div>
              </div>
              <DropdownMenuItem asChild>
                <Link href="/settings" className="flex w-full">
                  <User className="h-4 w-4 mr-2" />
                  Perfil
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings" className="flex w-full">
                  <Cog className="h-4 w-4 mr-2" />
                  Configurações
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/help" className="flex w-full">
                  <HelpCircle className="h-4 w-4 mr-2" />
                  Ajuda
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-rose-600 focus:text-rose-600">
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
