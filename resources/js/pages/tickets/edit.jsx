import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/ui/PageHeader';
import { TicketForm } from '@/components/tickets/TicketForm';
import AppLayout from '@/layouts/AppLayout';
import tickets from '@/routes/tickets';

export default function TicketEdit({ ticket, options }) {
    // Seed the form from the resource. Enums arrive as {value,...}; relations as
    // trimmed objects — we only need their ids here.
    const form = useForm({
        subject: ticket.subject,
        body: ticket.body,
        category_id: String(ticket.category?.id ?? ''),
        priority: ticket.priority.value,
        status: ticket.status.value,
        assignee_id: ticket.assignee?.id ?? null,
        tags: ticket.tags.map((tag) => tag.id),
    });

    function submit(event) {
        event.preventDefault();
        form.put(tickets.update(ticket.id).url);
    }

    return (
        <>
            <Head title={`Edit ${ticket.reference}`} />

            <PageHeader
                title={`Edit ${ticket.reference}`}
                subtitle={ticket.subject}
                backHref={tickets.show(ticket.id).url}
                backLabel="Back to ticket"
            />

            <form onSubmit={submit}>
                <Card>
                    <CardBody className="p-5 sm:p-6">
                        <TicketForm form={form} options={options} mode="edit" />
                    </CardBody>
                    <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
                        <Button
                            variant="secondary"
                            href={tickets.show(ticket.id).url}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            <Icon.Check className="size-4" />
                            Save changes
                        </Button>
                    </div>
                </Card>
            </form>
        </>
    );
}

TicketEdit.layout = (page) => <AppLayout>{page}</AppLayout>;
