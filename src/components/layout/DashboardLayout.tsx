'use client';

import { cn } from '@/lib/utils/helpers';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ReactNode, useState } from 'react';

export function DashboardLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Mobile sidebar overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity',
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main content */}
      <div className="lg:pl-64 transition-all duration-300">
        {/* Header */}
        <Header />
        
        {/* Page content */}
        <main className="p-4 lg:p-6 pt-4">
          {children}
        </main>
      </div>
      
      {/* Mobile sidebar toggle button (when sidebar closed) */}
      <button
        onClick={() => setSidebarOpen(true)}
        className={cn(
          'fixed bottom-4 left-4 z-50 lg:hidden flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg',
          'hover:bg-brand-700 transition-colors'
        )}
        aria-label="Abrir menu"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  );
}