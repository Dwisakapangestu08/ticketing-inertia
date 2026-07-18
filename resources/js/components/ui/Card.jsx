import { cn } from '@/lib/utils';

/**
 * Compound card primitives. Compose as:
 *   <Card><CardHeader><CardTitle/></CardHeader><CardBody/></Card>
 */
export function Card({ className, ...props }) {
    return (
        <div
            className={cn(
                'rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900',
                className,
            )}
            {...props}
        />
    );
}

export function CardHeader({ className, ...props }) {
    return (
        <div
            className={cn(
                'flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800',
                className,
            )}
            {...props}
        />
    );
}

export function CardTitle({ className, ...props }) {
    return (
        <h3
            className={cn('text-sm font-semibold text-slate-900 dark:text-slate-100', className)}
            {...props}
        />
    );
}

export function CardBody({ className, ...props }) {
    return <div className={cn('px-5 py-4', className)} {...props} />;
}
