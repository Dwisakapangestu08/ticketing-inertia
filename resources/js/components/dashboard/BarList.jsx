import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/icons';

/**
 * Horizontal proportional bar list, used for both the category breakdown and
 * the agent workload widgets.
 *
 * @param {{ items: Array<{ label: string, value: number, color?: string }>, emptyLabel?: string }} props
 */
export function BarList({ items, emptyLabel = 'No data yet' }) {
    if (!items || items.length === 0) {
        return (
            <EmptyState
                icon={Icon.Inbox}
                title={emptyLabel}
                className="border-0 py-8"
            />
        );
    }

    const max = Math.max(1, ...items.map((item) => item.value));

    return (
        <ul className="space-y-3">
            {items.map((item, index) => (
                <li key={index}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="truncate text-slate-600 dark:text-slate-300">
                            {item.label}
                        </span>
                        <span className="font-medium text-slate-900 tabular-nums dark:text-slate-100">
                            {item.value}
                        </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                            className="h-full rounded-full"
                            style={{
                                width: `${(item.value / max) * 100}%`,
                                backgroundColor:
                                    item.color ?? 'var(--color-brand-500)',
                            }}
                        />
                    </div>
                </li>
            ))}
        </ul>
    );
}
