/**
 * Presentation helpers for the dates the API sends as ISO-8601 strings.
 * Centralising these keeps formatting consistent and locale-aware across pages.
 */

const dateFormatter = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

const relativeFormatter = new Intl.RelativeTimeFormat('en', {
    numeric: 'auto',
});

/** @param {string | null | undefined} iso */
export function formatDate(iso) {
    if (!iso) {
        return '—';
    }

    return dateFormatter.format(new Date(iso));
}

/** @param {string | null | undefined} iso */
export function formatDateTime(iso) {
    if (!iso) {
        return '—';
    }

    return dateTimeFormatter.format(new Date(iso));
}

const DIVISIONS = [
    { amount: 60, unit: 'second' },
    { amount: 60, unit: 'minute' },
    { amount: 24, unit: 'hour' },
    { amount: 7, unit: 'day' },
    { amount: 4.34524, unit: 'week' },
    { amount: 12, unit: 'month' },
    { amount: Number.POSITIVE_INFINITY, unit: 'year' },
];

/**
 * "3 hours ago", "in 2 days", ... from an ISO string.
 *
 * @param {string | null | undefined} iso
 */
export function formatRelative(iso) {
    if (!iso) {
        return '—';
    }

    let duration = (new Date(iso).getTime() - Date.now()) / 1000;

    for (const division of DIVISIONS) {
        if (Math.abs(duration) < division.amount) {
            return relativeFormatter.format(
                Math.round(duration),
                division.unit,
            );
        }

        duration /= division.amount;
    }

    return '—';
}
