import { Deferred, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { BarList } from '@/components/dashboard/BarList';
import { VolumeChart } from '@/components/dashboard/VolumeChart';
import { TicketTable } from '@/components/tickets/TicketTable';
import AppLayout from '@/layouts/AppLayout';
import tickets from '@/routes/tickets';

const DEFERRED = [
    'volumeTrend',
    'categoryBreakdown',
    'agentWorkload',
    'recentTickets',
];

export default function Dashboard({
    kpis,
    volumeTrend,
    categoryBreakdown,
    agentWorkload,
    recentTickets,
}) {
    return (
        <>
            <Head title="Dashboard" />

            <PageHeader
                title="Dashboard"
                subtitle="Support operations at a glance"
            >
                <Button variant="secondary" href={tickets.index().url}>
                    <Icon.Ticket className="size-4" />
                    View queue
                </Button>
                <Button href={tickets.create().url}>
                    <Icon.Plus className="size-4" />
                    New ticket
                </Button>
            </PageHeader>

            {/* KPI row — sent inline with the page, so it paints immediately. */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                    label="Open"
                    value={kpis.open}
                    icon={Icon.Ticket}
                    tone="blue"
                />
                <StatCard
                    label="Pending"
                    value={kpis.pending}
                    icon={Icon.Clock}
                    tone="amber"
                />
                <StatCard
                    label="Unassigned"
                    value={kpis.unassigned}
                    icon={Icon.User}
                    tone="violet"
                />
                <StatCard
                    label="Urgent (active)"
                    value={kpis.urgent}
                    icon={Icon.Alert}
                    tone="red"
                />
            </div>

            {/* Insights — deferred as one grouped follow-up request. */}
            <Deferred data={DEFERRED} fallback={<InsightsSkeleton />}>
                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="space-y-4 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Ticket volume</CardTitle>
                            </CardHeader>
                            <CardBody>
                                <VolumeChart data={volumeTrend ?? []} />
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Recent activity</CardTitle>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    href={tickets.index().url}
                                >
                                    View all
                                    <Icon.ChevronRight className="size-4" />
                                </Button>
                            </CardHeader>
                            <CardBody className="px-0 py-0">
                                <TicketTable
                                    items={
                                        recentTickets?.data ??
                                        recentTickets ??
                                        []
                                    }
                                />
                            </CardBody>
                        </Card>
                    </div>

                    <div className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>By category</CardTitle>
                            </CardHeader>
                            <CardBody>
                                <BarList
                                    items={(categoryBreakdown ?? []).map(
                                        (c) => ({
                                            label: c.name,
                                            value: c.count,
                                            color: c.color,
                                        }),
                                    )}
                                />
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Agent workload</CardTitle>
                            </CardHeader>
                            <CardBody>
                                <BarList
                                    items={(agentWorkload ?? []).map((a) => ({
                                        label: a.name,
                                        value: a.active,
                                        color: a.avatar_color,
                                    }))}
                                    emptyLabel="No active tickets"
                                />
                            </CardBody>
                        </Card>
                    </div>
                </div>
            </Deferred>
        </>
    );
}

/** Skeleton shown while the deferred insights load. */
function InsightsSkeleton() {
    return (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
                <SkeletonCard className="h-56" />
                <SkeletonCard className="h-64" />
            </div>
            <div className="space-y-4">
                <SkeletonCard className="h-48" />
                <SkeletonCard className="h-48" />
            </div>
        </div>
    );
}

function SkeletonCard({ className }) {
    return (
        <div
            className={`animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}
        >
            <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
        </div>
    );
}

Dashboard.layout = (page) => <AppLayout>{page}</AppLayout>;
