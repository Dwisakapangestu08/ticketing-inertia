/**
 * Dependency-free inline SVG icons. Each forwards className/props so callers can
 * size and color them with utilities (e.g. `<Icon.Search className="size-4" />`).
 *
 * Using a local set avoids shipping an icon library for the handful we need.
 */
function Base({ children, className = 'size-5', ...props }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            {...props}
        >
            {children}
        </svg>
    );
}

export const Icon = {
    Dashboard: (p) => (
        <Base {...p}>
            <rect x="3" y="3" width="7" height="9" rx="1" />
            <rect x="14" y="3" width="7" height="5" rx="1" />
            <rect x="14" y="12" width="7" height="9" rx="1" />
            <rect x="3" y="16" width="7" height="5" rx="1" />
        </Base>
    ),
    Ticket: (p) => (
        <Base {...p}>
            <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4z" />
            <path d="M13 6v12" strokeDasharray="2 2" />
        </Base>
    ),
    Search: (p) => (
        <Base {...p}>
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
        </Base>
    ),
    Plus: (p) => (
        <Base {...p}>
            <path d="M12 5v14M5 12h14" />
        </Base>
    ),
    Filter: (p) => (
        <Base {...p}>
            <path d="M3 5h18l-7 8v6l-4-2v-4z" />
        </Base>
    ),
    ChevronLeft: (p) => (
        <Base {...p}>
            <path d="m15 18-6-6 6-6" />
        </Base>
    ),
    ChevronRight: (p) => (
        <Base {...p}>
            <path d="m9 18 6-6-6-6" />
        </Base>
    ),
    Check: (p) => (
        <Base {...p}>
            <path d="M20 6 9 17l-5-5" />
        </Base>
    ),
    Trash: (p) => (
        <Base {...p}>
            <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6" />
        </Base>
    ),
    Edit: (p) => (
        <Base {...p}>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
        </Base>
    ),
    X: (p) => (
        <Base {...p}>
            <path d="M18 6 6 18M6 6l12 12" />
        </Base>
    ),
    Tag: (p) => (
        <Base {...p}>
            <path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
            <circle cx="7.5" cy="7.5" r="1" />
        </Base>
    ),
    Inbox: (p) => (
        <Base {...p}>
            <path d="M22 12h-6l-2 3h-4l-2-3H2" />
            <path d="M5.5 5h13a2 2 0 0 1 1.9 1.4L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6l1.6-5.6A2 2 0 0 1 5.5 5z" />
        </Base>
    ),
    Clock: (p) => (
        <Base {...p}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </Base>
    ),
    Alert: (p) => (
        <Base {...p}>
            <path d="M12 9v4M12 17h.01" />
            <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
        </Base>
    ),
    User: (p) => (
        <Base {...p}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
        </Base>
    ),
    Users: (p) => (
        <Base {...p}>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 21a6.5 6.5 0 0 1 13 0" />
            <path d="M16 5.5a3.5 3.5 0 0 1 0 6.9M18 21a6.5 6.5 0 0 0-3-5.5" />
        </Base>
    ),
    Send: (p) => (
        <Base {...p}>
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22l-4-9-9-4z" />
        </Base>
    ),
    Lock: (p) => (
        <Base {...p}>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </Base>
    ),
    ArrowLeft: (p) => (
        <Base {...p}>
            <path d="M19 12H5M12 19l-7-7 7-7" />
        </Base>
    ),
};
