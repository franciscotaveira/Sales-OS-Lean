import { cn } from '@/lib/utils/helpers';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
}

const sizeClasses = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const statusSizeClasses = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

const statusColors = {
  online: 'bg-emerald-500',
  offline: 'bg-slate-400',
  busy: 'bg-rose-500',
  away: 'bg-amber-500',
};

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = 'md', shape = 'circle', status, ...props }, ref) => {
    const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';
    
    const getInitials = (str: string) => {
      return str
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    };
    
    const getColor = (str: string) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
      }
      const hue = hash % 360;
      return `hsl(${hue}, 65%, 55%)`;
    };
    
    return (
      <div ref={ref} className={cn('relative inline-flex shrink-0 overflow-hidden', shapeClass, sizeClasses[size], className)} {...props}>
        {src ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : null}
        {!src && name ? (
          <div
            className={cn('w-full h-full flex items-center justify-center font-medium', 'select-none')}
            style={{ backgroundColor: getColor(name) }}
          >
            {getInitials(name)}
          </div>
        ) : (
          <div className={cn('w-full h-full flex items-center justify-center font-medium select-none hidden', 'bg-slate-200 dark:bg-slate-700')}>
            <svg className="w-1/2 h-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        )}
        {status && (
          <span
            className={cn(
              'absolute bottom-0 right-0 border-2 border-white dark:border-slate-900 rounded-full',
              statusSizeClasses[size],
              statusColors[status]
            )}
            aria-label={status}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export const AvatarGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { max?: number; size?: AvatarProps['size'] }>(
  ({ className, children, max = 5, size = 'md', ...props }, ref) => {
    const kids = React.Children.toArray(children);
    const visible = kids.slice(0, max);
    const remaining = kids.length - max;
    
    return (
      <div ref={ref} className={cn('flex -space-x-2', className)} {...props}>
        {visible.map((child, index) =>
          React.cloneElement(child as React.ReactElement, {
            key: index,
            size,
            className: cn('ring-2 ring-white dark:ring-slate-900', (child as React.ReactElement).props.className),
          })
        )}
        {remaining > 0 && (
          <div
            className={cn(
              'flex items-center justify-center font-medium border-2 border-white dark:border-slate-900',
              sizeClasses[size],
              shape === 'circle' ? 'rounded-full' : 'rounded-lg',
              'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            )}
            size={size}
          >
            +{remaining}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';