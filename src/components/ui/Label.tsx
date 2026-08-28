import * as React from 'react';
import { cn } from '@/lib/utils/helpers';

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  className?: string;
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, ...props }, ref) => (
    <label
      ref={ref}
      className={cn('text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block', className)}
      {...props}
    >
      {children}
    </label>
  )
);

Label.displayName = 'Label';
