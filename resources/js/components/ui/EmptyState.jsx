import { cn } from '@/lib/utils';

/**
 * Friendly placeholder for empty lists / no-results states.
 *
 * @param {{ icon?: React.ComponentType<any>, title: string, description?: string, action?: React.ReactNode, className?: string }} props
 */
export function EmptyState({ icon: IconComponent, title, description, action, className }) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center dark:border-slate-700',
                className,
            )}
        >
            {IconComponent && (
                <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                    <IconComponent className="size-5" />
                </div>
            )}
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
            {description && (
                <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
