import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const SORTS = [
    { value: 'latest', label: 'Latest activity' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'priority', label: 'Priority' },
    { value: 'subject', label: 'Subject A–Z' },
];

/**
 * Filter toolbar for the ticket queue. Purely presentational: it reads the
 * current values and calls back into the `useFilterParams` handle. Every change
 * triggers a debounced/immediate partial reload handled by that hook.
 *
 * @param {{ values: Record<string,string>, options: any, onChange: (key: string, value: string) => void, onReset: () => void, isActive: boolean, processing?: boolean }} props
 */
export function TicketFilters({
    values,
    options,
    onChange,
    onReset,
    isActive,
    processing,
}) {
    const categories = (
        options?.categories?.data ??
        options?.categories ??
        []
    ).map((c) => ({
        value: String(c.id),
        label: c.name,
    }));

    const agents = (options?.agents?.data ?? options?.agents ?? []).map(
        (a) => ({
            value: String(a.id),
            label: a.name,
        }),
    );

    const statuses = (options?.statuses ?? []).map((s) => ({
        value: s.value,
        label: s.label,
    }));
    const priorities = (options?.priorities ?? []).map((p) => ({
        value: p.value,
        label: p.label,
    }));

    return (
        <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {/* Search — debounced inside the hook */}
                <div className="relative flex-1">
                    <Icon.Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="search"
                        value={values.search ?? ''}
                        onChange={(event) =>
                            onChange('search', event.target.value)
                        }
                        placeholder="Search by reference or subject…"
                        className="block w-full rounded-lg border-0 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 shadow-sm ring-1 ring-slate-300 ring-inset placeholder:text-slate-400 focus:ring-2 focus:ring-brand-600 focus:ring-inset dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700"
                    />
                    {processing && (
                        <span className="absolute top-1/2 right-3 size-3 -translate-y-1/2 animate-ping rounded-full bg-brand-500" />
                    )}
                </div>

                <div className="w-full sm:w-48">
                    <Select
                        options={SORTS}
                        value={values.sort ?? 'latest'}
                        onChange={(event) =>
                            onChange('sort', event.target.value)
                        }
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Select
                    placeholder="All statuses"
                    options={statuses}
                    value={values.status ?? ''}
                    onChange={(event) => onChange('status', event.target.value)}
                />
                <Select
                    placeholder="All priorities"
                    options={priorities}
                    value={values.priority ?? ''}
                    onChange={(event) =>
                        onChange('priority', event.target.value)
                    }
                />
                <Select
                    placeholder="All categories"
                    options={categories}
                    value={values.category ?? ''}
                    onChange={(event) =>
                        onChange('category', event.target.value)
                    }
                />
                <Select
                    placeholder="Any assignee"
                    options={[
                        { value: 'me', label: 'Assigned to me' },
                        { value: 'unassigned', label: 'Unassigned' },
                        ...agents,
                    ]}
                    value={values.assignee ?? ''}
                    onChange={(event) =>
                        onChange('assignee', event.target.value)
                    }
                />
            </div>

            <div className={cn('flex justify-end', !isActive && 'hidden')}>
                <Button variant="ghost" size="sm" onClick={onReset}>
                    <Icon.X className="size-4" />
                    Clear filters
                </Button>
            </div>
        </div>
    );
}
