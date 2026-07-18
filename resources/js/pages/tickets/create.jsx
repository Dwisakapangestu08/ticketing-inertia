import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/ui/PageHeader';
import { TicketForm } from '@/components/tickets/TicketForm';
import AppLayout from '@/layouts/AppLayout';
import tickets from '@/routes/tickets';

export default function TicketCreate({ options }) {
    const form = useForm({
        subject: '',
        body: '',
        category_id: '',
        priority: 'medium',
        requester_id: '',
        assignee_id: null,
        tags: [],
    });

    function submit(event) {
        event.preventDefault();
        form.post(tickets.store().url);
    }

    return (
        <>
            <Head title="New ticket" />

            <PageHeader
                title="New ticket"
                subtitle="Log an issue on behalf of a customer"
                backHref={tickets.index().url}
                backLabel="Back to queue"
            />

            <form onSubmit={submit}>
                <Card>
                    <CardBody className="p-5 sm:p-6">
                        <TicketForm
                            form={form}
                            options={options}
                            mode="create"
                        />
                    </CardBody>
                    <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
                        <Button variant="secondary" href={tickets.index().url}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            <Icon.Check className="size-4" />
                            Create ticket
                        </Button>
                    </div>
                </Card>
            </form>
        </>
    );
}

TicketCreate.layout = (page) => <AppLayout>{page}</AppLayout>;
