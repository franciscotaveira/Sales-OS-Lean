import * as React from 'react';
import { cn } from '@/lib/utils/helpers';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'brand';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot = false, children, ...props }, ref) => {
    const variants = {
      default: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
      secondary: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
      destructive: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-200',
      outline: 'text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 bg-transparent',
      success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200',
      warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200',
      info: 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-200',
      brand: 'bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-200',
    };
    
    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-xs',
      lg: 'px-3 py-1 text-sm',
    };
    
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1 font-medium rounded-full',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export const stageBadges: Record<string, { variant: BadgeProps['variant']; label: string }> = {
  NOVO: { variant: 'info', label: 'Novo' },
  CONTATADO: { variant: 'secondary', label: 'Contactado' },
  QUALIFICADO: { variant: 'warning', label: 'Qualificado' },
  AGENDADO: { variant: 'brand', label: 'Agendado' },
  FECHADO: { variant: 'success', label: 'Fechado' },
  PERDIDO: { variant: 'destructive', label: 'Perdido' },
};

export const serviceBadges: Record<string, { variant: BadgeProps['variant']; label: string }> = {
  EXPRESS: { variant: 'success', label: 'Express' },
  PREMIUM: { variant: 'info', label: 'Premium' },
  LUXO: { variant: 'default', label: 'Luxo' },
  NAO_DEFINIDO: { variant: 'secondary', label: 'Não definido' },
};

export const originBadges: Record<string, { variant: BadgeProps['variant']; label: string }> = {
  INSTAGRAM_AD: { variant: 'default', label: 'Instagram Ads' },
  INDICACAO: { variant: 'warning', label: 'Indicação' },
  ORGANICO: { variant: 'secondary', label: 'Orgânico' },
  SALAO_PARCEIRO: { variant: 'default', label: 'Salão Parceiro' },
  WHATSAPP_ORGANICO: { variant: 'success', label: 'WhatsApp Orgânico' },
};

export const callStatusBadges: Record<string, { variant: BadgeProps['variant']; label: string }> = {
  CONCLUIDA: { variant: 'success', label: 'Concluída' },
  PERDIDA: { variant: 'destructive', label: 'Perdida' },
  OCUPADO: { variant: 'warning', label: 'Ocupado' },
  NAO_ATENDIDA: { variant: 'secondary', label: 'Não atendida' },
};

export const templateCategoryBadges: Record<string, { variant: BadgeProps['variant']; label: string }> = {
  MARKETING: { variant: 'default', label: 'Marketing' },
  UTILITY: { variant: 'success', label: 'Utility' },
  AUTHENTICATION: { variant: 'info', label: 'Auth' },
};

export const templateStatusBadges: Record<string, { variant: BadgeProps['variant']; label: string }> = {
  DRAFT: { variant: 'secondary', label: 'Rascunho' },
  PENDING: { variant: 'warning', label: 'Pendente' },
  APPROVED: { variant: 'success', label: 'Aprovado' },
  REJECTED: { variant: 'destructive', label: 'Rejeitado' },
};
