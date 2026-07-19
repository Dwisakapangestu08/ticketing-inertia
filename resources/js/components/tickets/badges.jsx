import { Badge } from '@/components/ui/Badge';

/**
 * Thin wrappers that turn the {value,label,color} objects the API sends for a
 * ticket's status/priority into badges. The color/label are decided on the
 * server (the enums), so these components carry zero business logic.
 */

export function StatusBadge({ status }) {
    if (!status) return null;
    return (
        <Badge tone={status.color} dot>
            {status.label}
        </Badge>
    );
}

export function PriorityBadge({ priority }) {
    if (!priority) return null;
    return <Badge tone={priority.color}>{priority.label}</Badge>;
}

export function SourceBadge({ source }) {
    if (!source) return null;
    return <Badge tone="slate">{source.label}</Badge>;
}
