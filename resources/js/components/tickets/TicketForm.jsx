import { Input, Select, Textarea } from '@/components/ui/Field';
import { cn } from '@/lib/utils';

/**
 * Shared create/edit form body. Driven entirely by an Inertia `useForm` handle
 * passed in as `form`, so both pages reuse the exact same field layout and
 * validation-error wiring — only the submit target differs.
 *
 * @param {{ form: ReturnType<typeof import('@inertiajs/react').useForm>, options: any, mode: 'create'|'edit' }} props
 */
export function TicketForm({ form, options, mode }) {
    const { data, setData, errors } = form;

    const toOptions = (collection, labelKey = 'name') =>
        (collection?.data ?? collection ?? []).map((item) => ({
            value: String(item.id),
            label: item[labelKey],
        }));

    function toggleTag(id) {
        const set = new Set(data.tags ?? []);
        set.has(id) ? set.delete(id) : set.add(id);
        setData('tags', [...set]);
    }

    const tags = options?.tags?.data ?? options?.tags ?? [];

    return (
        <div className="space-y-5">
            <Input
                label="Subject"
                required
                value={data.subject}
                onChange={(event) => setData('subject', event.target.value)}
                error={errors.subject}
                placeholder="Short summary of the issue"
            />

            <Textarea
                label="Description"
                required
                rows={6}
                value={data.body}
                onChange={(event) => setData('body', event.target.value)}
                error={errors.body}
                placeholder="Describe the problem in detail…"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                    label="Category"
                    required
                    placeholder="Select a category"
                    options={toOptions(options?.categories)}
                    value={data.category_id ? String(data.category_id) : ''}
                    onChange={(event) =>
                        setData('category_id', event.target.value)
                    }
                    error={errors.category_id}
                />

                <Select
                    label="Priority"
                    required
                    options={(options?.priorities ?? []).map((p) => ({
                        value: p.value,
                        label: p.label,
                    }))}
                    value={data.priority}
                    onChange={(event) =>
                        setData('priority', event.target.value)
                    }
                    error={errors.priority}
                />

                {mode === 'create' && (
                    <Select
                        label="Requester"
                        required
                        placeholder="Who reported this?"
                        options={toOptions(options?.requesters)}
                        value={
                            data.requester_id ? String(data.requester_id) : ''
                        }
                        onChange={(event) =>
                            setData('requester_id', event.target.value)
                        }
                        error={errors.requester_id}
                    />
                )}

                {mode === 'edit' && (
                    <Select
                        label="Status"
                        required
                        options={(options?.statuses ?? []).map((s) => ({
                            value: s.value,
                            label: s.label,
                        }))}
                        value={data.status}
                        onChange={(event) =>
                            setData('status', event.target.value)
                        }
                        error={errors.status}
                    />
                )}

                <Select
                    label="Assignee"
                    placeholder="Unassigned"
                    options={toOptions(options?.agents)}
                    value={data.assignee_id ? String(data.assignee_id) : ''}
                    onChange={(event) =>
                        setData('assignee_id', event.target.value || null)
                    }
                    error={errors.assignee_id}
                />
            </div>

            {tags.length > 0 && (
                <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Tags
                    </span>
                    <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => {
                            const active = (data.tags ?? []).includes(tag.id);
                            return (
                                <button
                                    key={tag.id}
                                    type="button"
                                    onClick={() => toggleTag(tag.id)}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition-colors ring-inset',
                                        active
                                            ? 'dark:text-brand-300 bg-brand-50 text-brand-700 ring-brand-600/30 dark:bg-brand-600/20'
                                            : 'text-slate-600 ring-slate-300 hover:bg-slate-50 dark:text-slate-400 dark:ring-slate-700 dark:hover:bg-slate-800',
                                    )}
                                >
                                    <span
                                        className="size-1.5 rounded-full"
                                        style={{ backgroundColor: tag.color }}
                                    />
                                    {tag.name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
