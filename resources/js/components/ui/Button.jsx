import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

const VARIANTS = {
    primary:
        'bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus-visible:outline-brand-600',
    secondary:
        'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus-visible:outline-slate-400 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700/60',
    ghost: 'text-slate-600 hover:bg-slate-100 focus-visible:outline-slate-400 dark:text-slate-300 dark:hover:bg-slate-800',
    danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:outline-red-600',
};

const SIZES = {
    sm: 'gap-1.5 px-2.5 py-1.5 text-xs',
    md: 'gap-2 px-3.5 py-2 text-sm',
};

const BASE =
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50';

/**
 * Polymorphic button. Renders an Inertia <Link> when `href` is provided,
 * otherwise a native <button>. Keeps every clickable in the app visually
 * consistent and accessible.
 */
export function Button({
    variant = 'primary',
    size = 'md',
    href,
    className,
    children,
    ...props
}) {
    const classes = cn(BASE, VARIANTS[variant], SIZES[size], className);

    if (href) {
        return (
            <Link href={href} className={classes} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <button className={classes} {...props}>
            {children}
        </button>
    );
}
