import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select, Textarea } from '@/components/ui/Field';
import { Icon } from '@/components/ui/icons';
import {
    PriorityBadge,
    StatusBadge,
    SourceBadge,
} from '@/components/tickets/badges';
import { formatDateTime, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import AppLayout from '@/layouts/AppLayout';
import tickets from '@/routes/tickets';

export default function TicketShow({ ticket, agents, statusOptions }) {
    const { auth } = usePage().props;
    const canEdit = ticket.can?.update;

    function changeStatus(value) {
        router.patch(
            tickets.status.update(ticket.id).url,
            { status: value },
            { preserveScroll: true },
        );
    }

    function changeAssignee(value) {
        router.patch(
            tickets.assignee.update(ticket.id).url,
            { assignee_id: value === '' ? null : Number(value) },
            { preserveScroll: true },
        );
    }

    function destroy() {
        if (
            confirm(`Delete ticket ${ticket.reference}? This cannot be undone.`)
        ) {
            router.delete(tickets.destroy(ticket.id).url);
        }
    }

    return (
        <>
            <Head title={`${ticket.reference} · ${ticket.subject}`} />

            {/* Header */}
            <div className="mb-6">
                <Link
                    href={tickets.index().url}
                    className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                    <Icon.ArrowLeft className="size-4" />
                    Back to queue
                </Link>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <div className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono">
                                {ticket.reference}
                            </span>
                            <StatusBadge status={ticket.status} />
                            <PriorityBadge priority={ticket.priority} />
                            <SourceBadge source={ticket.source} />
                        </div>
                        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                            {ticket.subject}
                        </h1>
                    </div>

                    {canEdit && (
                        <div className="flex shrink-0 items-center gap-2">
                            <Button
                                variant="secondary"
                                href={tickets.edit(ticket.id).url}
                            >
                                <Icon.Edit className="size-4" />
                                Edit
                            </Button>
                            {ticket.can?.delete && (
                                <Button variant="danger" onClick={destroy}>
                                    <Icon.Trash className="size-4" />
                                    Delete
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Main column: conversation */}
                <div className="space-y-4 lg:col-span-2">
                    <Card>
                        <CardBody>
                            <MessageHeader
                                user={ticket.requester}
                                timestamp={ticket.created_at}
                                label="opened this ticket"
                            />
                            <p className="mt-3 text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                                {ticket.body}
                            </p>
                        </CardBody>
                    </Card>

                    {ticket.comments.length > 0 && (
                        <div className="space-y-3">
                            {ticket.comments.map((comment) => (
                                <Card
                                    key={comment.id}
                                    className={cn(
                                        comment.is_internal &&
                                            'border-amber-200 bg-amber-50/60 dark:border-amber-500/30 dark:bg-amber-500/5',
                                    )}
                                >
                                    <CardBody>
                                        <MessageHeader
                                            user={comment.author}
                                            timestamp={comment.created_at}
                                            badge={
                                                comment.is_internal ? (
                                                    <Badge tone="amber">
                                                        <Icon.Lock className="size-3" />
                                                        Internal note
                                                    </Badge>
                                                ) : null
                                            }
                                        />
                                        <p className="mt-3 text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                                            {comment.body}
                                        </p>
                                    </CardBody>
                                </Card>
                            ))}
                        </div>
                    )}

                    {ticket.can?.comment && (
                        <ReplyForm
                            ticket={ticket}
                            isStaff={auth?.user?.is_staff}
                        />
                    )}
                </div>

                {/* Sidebar: properties */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Details</CardTitle>
                        </CardHeader>
                        <CardBody className="space-y-4">
                            <div>
                                <PropertyLabel>Status</PropertyLabel>
                                <Select
                                    className="mt-1"
                                    disabled={!canEdit}
                                    options={statusOptions.map((s) => ({
                                        value: s.value,
                                        label: s.label,
                                    }))}
                                    value={ticket.status.value}
                                    onChange={(event) =>
                                        changeStatus(event.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <div className="flex items-center justify-between">
                                    <PropertyLabel>Assignee</PropertyLabel>
                                    {canEdit &&
                                        auth?.user?.is_staff &&
                                        ticket.assignee?.id !==
                                            auth.user.id && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    changeAssignee(
                                                        String(auth.user.id),
                                                    )
                                                }
                                                className="dark:text-brand-400 text-xs font-medium text-brand-600 hover:text-brand-700"
                                            >
                                                Assign to me
                                            </button>
                                        )}
                                </div>
                                <Select
                                    className="mt-1"
                                    disabled={!canEdit}
                                    placeholder="Unassigned"
                                    options={(agents?.data ?? agents ?? []).map(
                                        (a) => ({
                                            value: String(a.id),
                                            label: a.name,
                                        }),
                                    )}
                                    value={
                                        ticket.assignee
                                            ? String(ticket.assignee.id)
                                            : ''
                                    }
                                    onChange={(event) =>
                                        changeAssignee(event.target.value)
                                    }
                                />
                            </div>

                            <Property label="Priority">
                                <PriorityBadge priority={ticket.priority} />
                            </Property>

                            <Property label="Category">
                                <span className="inline-flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300">
                                    <span
                                        className="size-2 rounded-full"
                                        style={{
                                            backgroundColor:
                                                ticket.category?.color,
                                        }}
                                    />
                                    {ticket.category?.name}
                                </span>
                            </Property>

                            <Property label="Requester">
                                <span className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <Avatar user={ticket.requester} size="sm" />
                                    {ticket.requester?.name}
                                </span>
                            </Property>

                            {ticket.tags.length > 0 && (
                                <Property label="Tags">
                                    <div className="flex flex-wrap gap-1.5">
                                        {ticket.tags.map((tag) => (
                                            <Badge key={tag.id} tone="slate">
                                                <Icon.Tag className="size-3" />
                                                {tag.name}
                                            </Badge>
                                        ))}
                                    </div>
                                </Property>
                            )}
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Timeline</CardTitle>
                        </CardHeader>
                        <CardBody className="space-y-2.5 text-sm">
                            <TimelineRow
                                label="Created"
                                value={formatDateTime(ticket.created_at)}
                            />
                            <TimelineRow
                                label="First response"
                                value={
                                    ticket.first_responded_at
                                        ? formatRelative(
                                              ticket.first_responded_at,
                                          )
                                        : 'Awaiting reply'
                                }
                            />
                            <TimelineRow
                                label="Resolved"
                                value={
                                    ticket.resolved_at
                                        ? formatDateTime(ticket.resolved_at)
                                        : '—'
                                }
                            />
                            <TimelineRow
                                label="Last activity"
                                value={formatRelative(ticket.last_activity_at)}
                            />
                        </CardBody>
                    </Card>
                </div>
            </div>
        </>
    );
}

function MessageHeader({ user, timestamp, label, badge }) {
    return (
        <div className="flex items-center gap-2.5">
            <Avatar user={user} size="md" />
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {user?.name ?? 'Unknown'}
                    {label && (
                        <span className="ml-1 font-normal text-slate-500">
                            {label}
                        </span>
                    )}
                </p>
                <p className="text-xs text-slate-400">
                    {formatDateTime(timestamp)}
                </p>
            </div>
            {badge}
        </div>
    );
}

function ReplyForm({ ticket, isStaff }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        body: '',
        is_internal: false,
    });

    function submit(event) {
        event.preventDefault();
        post(tickets.comments.store(ticket.id).url, {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <Card>
            <CardBody>
                <form onSubmit={submit} className="space-y-3">
                    <Textarea
                        label="Add a reply"
                        rows={4}
                        value={data.body}
                        onChange={(event) =>
                            setData('body', event.target.value)
                        }
                        error={errors.body}
                        placeholder={
                            data.is_internal
                                ? 'Write an internal note…'
                                : 'Write a reply…'
                        }
                    />
                    <div className="flex items-center justify-between">
                        {isStaff ? (
                            <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={data.is_internal}
                                    onChange={(event) =>
                                        setData(
                                            'is_internal',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
                                />
                                Internal note (staff only)
                            </label>
                        ) : (
                            <span />
                        )}
                        <Button type="submit" disabled={processing}>
                            <Icon.Send className="size-4" />
                            {data.is_internal ? 'Post note' : 'Send reply'}
                        </Button>
                    </div>
                </form>
            </CardBody>
        </Card>
    );
}

function PropertyLabel({ children }) {
    return (
        <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
            {children}
        </span>
    );
}

function Property({ label, children }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <PropertyLabel>{label}</PropertyLabel>
            {children}
        </div>
    );
}

function TimelineRow({ label, value }) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-slate-500">{label}</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
                {value}
            </span>
        </div>
    );
}

TicketShow.layout = (page) => <AppLayout>{page}</AppLayout>;
