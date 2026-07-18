import { cn } from '@/lib/utils';
import { softTone } from '@/lib/tone';

/**
 * Soft, pill-shaped status/label badge. The `tone` is a color token coming
 * straight from a backend enum (status.color / priority.color), so business
 * meaning stays server-owned.
 */
export function Badge({ tone = 'slate', dot = false, className, children }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
                softTone(tone),
                className,
            )}
        >
            {dot && <span className="size-1.5 rounded-full bg-current opacity-70" />}
            {children}
        </span>
    );
}
