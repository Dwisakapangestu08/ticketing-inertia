import { Link } from '@inertiajs/react';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/icons';
import { PriorityBadge, StatusBadge } from '@/components/tickets/badges';
import { formatRelative } from '@/lib/format';
import tickets from '@/routes/tickets';

/**
 * The ticket queue table. Each row deep-links to the detail page and prefetches
 * it on hover, so opening a ticket feels instant. Columns collapse gracefully
 * on small screens (secondary columns are hidden below `md`/`lg`).
 */
export function TicketTable({ items }) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                <thead>
                    <tr className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <th className="px-4 py-3">Ticket</th>
                        <th className="hidden px-4 py-3 lg:table-cell">
                            Status
                        </th>
                        <th className="hidden px-4 py-3 sm:table-cell">
                            Priority
                        </th>
                        <th className="hidden px-4 py-3 md:table-cell">
                            Assignee
                        </th>
                        <th className="px-4 py-3 text-right">Activity</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((ticket) => (
                        <tr
                            key={ticket.id}
                            className="group transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                            <td className="px-4 py-3">
                                <div className="flex items-start gap-3">
                                    <span
                                        className="mt-1 hidden size-2 shrink-0 rounded-full sm:block"
                                        style={{
                                            backgroundColor:
                                                ticket.category?.color ??
                                                '#94a3b8',
                                        }}
                                        title={ticket.category?.name}
                                    />
                                    <div className="min-w-0">
                                        <Link
                                            href={tickets.show(ticket.id).url}
                                            prefetch
                                            className="dark:hover:text-brand-300 block truncate text-sm font-medium text-slate-900 hover:text-brand-700 dark:text-slate-100"
                                        >
                                            {ticket.subject}
                                        </Link>
                                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                                            <span className="font-mono">
                                                {ticket.reference}
                                            </span>
                                            <span className="text-slate-300">
                                                ·
                                            </span>
                                            <span>{ticket.category?.name}</span>
                                            {ticket.comments_count > 0 && (
                                                <>
                                                    <span className="text-slate-300">
                                                        ·
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Icon.Send className="size-3" />
                                                        {ticket.comments_count}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                        {/* Status/priority inline on small screens */}
                                        <div className="mt-1.5 flex items-center gap-1.5 lg:hidden">
                                            <StatusBadge
                                                status={ticket.status}
                                            />
                                            <span className="sm:hidden">
                                                <PriorityBadge
                                                    priority={ticket.priority}
                                                />
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="hidden px-4 py-3 lg:table-cell">
                                <StatusBadge status={ticket.status} />
                            </td>
                            <td className="hidden px-4 py-3 sm:table-cell">
                                <PriorityBadge priority={ticket.priority} />
                            </td>
                            <td className="hidden px-4 py-3 md:table-cell">
                                <div className="flex items-center gap-2">
                                    <Avatar user={ticket.assignee} size="sm" />
                                    <span className="text-sm text-slate-600 dark:text-slate-300">
                                        {ticket.assignee?.name ?? (
                                            <span className="text-slate-400">
                                                Unassigned
                                            </span>
                                        )}
                                    </span>
                                </div>
                            </td>
                            <td className="px-4 py-3 text-right text-xs whitespace-nowrap text-slate-500">
                                {formatRelative(ticket.last_activity_at)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
