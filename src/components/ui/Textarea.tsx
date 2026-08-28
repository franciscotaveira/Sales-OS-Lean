import * as React from 'react';
import { cn } from '@/lib/utils/helpers';
import { Label } from './Label';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, placeholder, minRows = 3, maxRows = 10, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');
    
    return (
      <div className="w-full">
        {label && <Label htmlFor={textareaId}>{label}</Label>}
        <div className="relative">
          <textarea
            ref={ref}
            id={textareaId}
            className={cn(
              'flex w-full rounded-lg border bg-background px-3 py-2 text-sm',
              'transition-colors duration-200 resize-none',
              'placeholder:text-slate-400',
              'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
              'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-100 dark:disabled:bg-slate-800',
              'border-slate-300 dark:border-slate-600',
              'hover:border-slate-400 dark:hover:border-slate-500',
              error && 'border-rose-500 focus:ring-rose-500',
              className
            )}
            style={{ minHeight: `${minRows * 2.5}rem`, maxHeight: `${maxRows * 2.5}rem` }}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
            placeholder={placeholder}
            {...props}
          />
        </div>
        {error && (
          <p id={`${textareaId}-error`} className="mt-1.5 text-sm text-rose-500" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${textareaId}-hint`} className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
