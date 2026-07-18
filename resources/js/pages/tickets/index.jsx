import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { TicketFilters } from '@/components/tickets/TicketFilters';
import { TicketTable } from '@/components/tickets/TicketTable';
import { useFilterParams } from '@/hooks/useFilterParams';
import AppLayout from '@/layouts/AppLayout';
import tickets from '@/routes/tickets';

// Props re-sent on every filter/paging partial reload. Keeping this list tight
// is what stops the (heavier) filterOptions query from re-running.
const RELOAD_ONLY = ['tickets', 'filters'];

export default function TicketsIndex({
    tickets: page,
    filters,
    filterOptions,
}) {
    const { values, setFilter, reset, isActive } = useFilterParams(
        tickets.index().url,
        filters,
        {
            only: RELOAD_ONLY,
            debouncedKeys: ['search'],
        },
    );

    const processing = useInertiaProcessing();

    return (
        <>
            <Head title="Tickets" />

            <PageHeader
                title="Tickets"
                subtitle={`${page.meta.total} tickets in the queue`}
            >
                <Button href={tickets.create().url}>
                    <Icon.Plus className="size-4" />
                    New ticket
                </Button>
            </PageHeader>

            <div className="space-y-4">
                <TicketFilters
                    values={values}
                    options={filterOptions}
                    onChange={setFilter}
                    onReset={reset}
                    isActive={isActive}
                    processing={processing}
                />

                {page.data.length > 0 ? (
                    <>
                        <TicketTable items={page.data} />
                        <Pagination meta={page.meta} only={RELOAD_ONLY} />
                    </>
                ) : (
                    <EmptyState
                        icon={Icon.Inbox}
                        title="No tickets found"
                        description={
                            isActive
                                ? 'No tickets match the current filters. Try clearing them.'
                                : 'When customers open tickets they will appear here.'
                        }
                        action={
                            isActive ? (
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={reset}
                                >
                                    Clear filters
                                </Button>
                            ) : (
                                <Button href={tickets.create().url} size="sm">
                                    <Icon.Plus className="size-4" />
                                    New ticket
                                </Button>
                            )
                        }
                    />
                )}
            </div>
        </>
    );
}

/**
 * Tracks whether an Inertia request is in flight so the search box can show a
 * subtle "working" indicator. Scoped to this page's lifetime.
 */
function useInertiaProcessing() {
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        const stopStart = router.on('start', () => setProcessing(true));
        const stopFinish = router.on('finish', () => setProcessing(false));
        return () => {
            stopStart();
            stopFinish();
        };
    }, []);

    return processing;
}

// Persistent layout: AppLayout stays mounted across visits.
TicketsIndex.layout = (page) => <AppLayout>{page}</AppLayout>;
