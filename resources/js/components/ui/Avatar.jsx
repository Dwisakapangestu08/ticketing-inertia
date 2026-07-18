import { cn } from '@/lib/utils';

const SIZES = {
    sm: 'size-6 text-[10px]',
    md: 'size-8 text-xs',
    lg: 'size-10 text-sm',
};

/**
 * Initials avatar. Uses the deterministic `avatar_color` the API sends so the
 * same person is always the same color, with no image pipeline.
 *
 * @param {{ user: { name: string, initials: string, avatar_color: string } | null, size?: keyof typeof SIZES, className?: string }} props
 */
export function Avatar({ user, size = 'md', className }) {
    if (!user) {
        return (
            <span
                className={cn(
                    'inline-flex items-center justify-center rounded-full bg-slate-200 font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-300',
                    SIZES[size],
                    className,
                )}
                title="Unassigned"
            >
                —
            </span>
        );
    }

    return (
        <span
            className={cn(
                'inline-flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-white dark:ring-slate-900',
                SIZES[size],
                className,
            )}
            style={{ backgroundColor: user.avatar_color }}
            title={user.name}
        >
            {user.initials}
        </span>
    );
}
