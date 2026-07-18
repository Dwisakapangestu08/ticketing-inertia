import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

/**
 * Renders the numbered pager from a Laravel resource-collection `meta` object.
 *
 * Each page link is an Inertia <Link> that performs a PARTIAL RELOAD (`only`)
 * with `preserveState`/`preserveScroll`, so paging never re-fetches the static
 * filter options and keeps the current scroll position.
 *
 * @param {{ meta: { current_page: number, last_page: number, from: number|null, to: number|null, total: number, links: Array<{url: string|null, label: string, active: boolean}> }, only?: string[] }} props
 */
export function Pagination({ meta, only = [] }) {
    if (!meta || meta.total === 0) return null;

    return (
        <nav className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-1 pt-4 sm:flex-row dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing <span className="font-medium text-slate-700 dark:text-slate-300">{meta.from ?? 0}</span>
                –<span className="font-medium text-slate-700 dark:text-slate-300">{meta.to ?? 0}</span> of{' '}
                <span className="font-medium text-slate-700 dark:text-slate-300">{meta.total}</span>
            </p>

            <div className="flex items-center gap-1">
                {meta.links.map((link, index) => {
                    const label = link.label
                        .replace('&laquo; Previous', '‹')
                        .replace('Next &raquo;', '›');

                    if (!link.url) {
                        return (
                            <span
                                key={index}
                                className="min-w-8 rounded-md px-2.5 py-1.5 text-center text-xs text-slate-300 dark:text-slate-600"
                                dangerouslySetInnerHTML={{ __html: label }}
                            />
                        );
                    }

                    return (
                        <Link
                            key={index}
                            href={link.url}
                            only={only}
                            preserveState
                            preserveScroll
                            replace
                            className={cn(
                                'min-w-8 rounded-md px-2.5 py-1.5 text-center text-xs font-medium transition-colors',
                                link.active
                                    ? 'bg-brand-600 text-white'
                                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                            )}
                            dangerouslySetInnerHTML={{ __html: label }}
                        />
                    );
                })}
            </div>
        </nav>
    );
}
