import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import tickets from '@/routes/tickets';

const NAV = [
    {
        label: 'Dashboard',
        href: dashboard().url,
        icon: Icon.Dashboard,
        match: (url) => url === '/',
    },
    {
        label: 'Tickets',
        href: tickets.index().url,
        icon: Icon.Ticket,
        match: (url) =>
            url.startsWith('/tickets') && !url.startsWith('/tickets/create'),
    },
    {
        label: 'New ticket',
        href: tickets.create().url,
        icon: Icon.Plus,
        match: (url) => url.startsWith('/tickets/create'),
    },
];

/**
 * Persistent application shell. Assigned as an Inertia persistent layout
 * (`Page.layout = ...`) so it stays mounted between page visits — the sidebar
 * never re-renders/re-mounts on navigation, which keeps things snappy.
 */
export default function AppLayout({ children }) {
    const { url, props } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Close the mobile drawer whenever the route changes.
    useEffect(() => setMobileOpen(false), [url]);

    return (
        <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
            {/* Sidebar (static on desktop, slide-over on mobile) */}
            <Sidebar
                url={url}
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                user={props.auth?.user}
            />

            <div className="flex min-h-screen flex-col">
                <Topbar
                    onMenu={() => setMobileOpen(true)}
                    user={props.auth?.user}
                />

                <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="mx-auto w-full max-w-6xl">{children}</div>
                </main>
            </div>

            <Toaster flash={props.flash} />
        </div>
    );
}

function Sidebar({ url, open, onClose, user }) {
    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900',
                    open ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <div className="flex h-16 items-center gap-2.5 px-5">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
                        <Icon.Inbox className="size-5" />
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Helpdesk Pro
                    </span>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-2">
                    {NAV.map((item) => {
                        const active = item.match(url);
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                prefetch
                                className={cn(
                                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                    active
                                        ? 'dark:text-brand-300 bg-brand-50 text-brand-700 dark:bg-brand-600/15'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
                                )}
                            >
                                <item.icon className="size-5 shrink-0" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {user && (
                    <div className="border-t border-slate-100 p-3 dark:border-slate-800">
                        <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
                            <Avatar user={user} size="md" />
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                    {user.role ?? 'Member'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </aside>
        </>
    );
}

function Topbar({ onMenu, user }) {
    return (
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/80">
            <button
                type="button"
                onClick={onMenu}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
                aria-label="Open navigation"
            >
                <Icon.Dashboard className="size-5" />
            </button>

            <div className="flex-1" />

            {user && (
                <div className="flex items-center gap-2.5">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                            {user.name}
                        </p>
                        <p className="text-xs text-slate-500">
                            {user.role ?? 'Member'}
                        </p>
                    </div>
                    <Avatar user={user} size="md" />
                </div>
            )}
        </header>
    );
}

/**
 * Flash toaster. Watches the shared `flash` prop and shows a transient toast
 * whenever a new success/error message arrives after a redirect. A ref guards
 * against re-showing the same message (and React's dev double-effect).
 */
function Toaster({ flash }) {
    const [toasts, setToasts] = useState([]);
    const seen = useRef('');

    useEffect(() => {
        const message = flash?.success ?? flash?.error;
        if (!message) return;

        const signature = `${flash.success ? 'success' : 'error'}:${message}`;
        if (signature === seen.current) return;
        seen.current = signature;

        const id = Date.now();
        setToasts((current) => [
            ...current,
            { id, message, type: flash.success ? 'success' : 'error' },
        ]);

        const timer = setTimeout(() => {
            setToasts((current) => current.filter((toast) => toast.id !== id));
        }, 3500);

        return () => clearTimeout(timer);
    }, [flash]);

    return (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={cn(
                        'pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ring-1',
                        toast.type === 'success'
                            ? 'bg-white text-emerald-700 ring-emerald-600/20 dark:bg-slate-800 dark:text-emerald-300'
                            : 'bg-white text-red-700 ring-red-600/20 dark:bg-slate-800 dark:text-red-300',
                    )}
                >
                    <span
                        className={cn(
                            'flex size-5 items-center justify-center rounded-full text-white',
                            toast.type === 'success'
                                ? 'bg-emerald-500'
                                : 'bg-red-500',
                        )}
                    >
                        {toast.type === 'success' ? (
                            <Icon.Check className="size-3.5" />
                        ) : (
                            <Icon.Alert className="size-3.5" />
                        )}
                    </span>
                    {toast.message}
                </div>
            ))}
        </div>
    );
}
