import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';

/**
 * Drives a set of URL-backed filters for an index page.
 *
 * Every change issues an Inertia `router.get` that:
 *   - `preserveState`  -> keeps the React tree (inputs keep focus),
 *   - `preserveScroll` -> no jump to top,
 *   - `replace`        -> doesn't spam the browser history,
 *   - `only`           -> a PARTIAL RELOAD: the server re-runs and re-sends only
 *                          the listed props (e.g. tickets + filters), never the
 *                          static filter options. This is the key perf win.
 *
 * Text inputs are debounced so we don't fire a request per keystroke.
 *
 * @param {string} url                     The index route URL.
 * @param {Record<string, any>} initial    Current filter state from the server.
 * @param {{ only?: string[], debouncedKeys?: string[], debounceMs?: number }} [options]
 */
export function useFilterParams(url, initial, options = {}) {
    const { only = [], debouncedKeys = ['search'], debounceMs = 300 } = options;

    const initialKey = JSON.stringify(initial);
    const [values, setValues] = useState(initial);

    // The server (via back/forward or a full reload) is the source of truth.
    // Resync during render — React's recommended "adjust state when a prop
    // changes" pattern (a prev-value state, no effect) — so there is no extra
    // commit/flash and no stale local filters after history navigation.
    const [syncedKey, setSyncedKey] = useState(initialKey);

    if (syncedKey !== initialKey) {
        setSyncedKey(initialKey);
        setValues(initial);
    }

    function visit(next) {
        router.get(url, pruneEmpty(next), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only,
        });
    }

    const debouncedVisit = useDebouncedCallback(visit, debounceMs);

    function setFilter(key, value) {
        const next = { ...values, [key]: value };
        setValues(next);

        if (debouncedKeys.includes(key)) {
            debouncedVisit(next);
        } else {
            debouncedVisit.cancel();
            visit(next);
        }
    }

    function reset() {
        const cleared = Object.fromEntries(
            Object.keys(values).map((key) => [key, '']),
        );
        setValues(cleared);
        visit(cleared);
    }

    const isActive = Object.entries(values).some(
        ([key, value]) => key !== 'sort' && value !== '' && value != null,
    );

    return { values, setFilter, reset, isActive };
}

/** Drop empty/null values so the URL stays clean and shareable. */
function pruneEmpty(params) {
    return Object.fromEntries(
        Object.entries(params).filter(
            ([, value]) => value !== '' && value != null,
        ),
    );
}
