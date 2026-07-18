import { Link } from '@inertiajs/react';
import { Icon } from '@/components/ui/icons';

/**
 * Consistent page heading: optional back link, title, subtitle and a slot for
 * primary actions on the right.
 */
export function PageHeader({ title, subtitle, backHref, backLabel = 'Back', children }) {
    return (
        <div className="mb-6">
            {backHref && (
                <Link
                    href={backHref}
                    className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                    <Icon.ArrowLeft className="size-4" />
                    {backLabel}
                </Link>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>
                    {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
                </div>
                {children && <div className="flex shrink-0 items-center gap-2">{children}</div>}
            </div>
        </div>
    );
}
