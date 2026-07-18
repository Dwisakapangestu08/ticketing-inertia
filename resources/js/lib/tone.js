/**
 * Maps the color *tokens* the backend enums emit (e.g. "amber", "emerald") to
 * concrete Tailwind class strings.
 *
 * IMPORTANT: the class strings are written out in full so Tailwind's compiler
 * can see them. Never build these by interpolation (`bg-${color}-50`) — those
 * classes would be purged from the production build.
 */
const SOFT_TONES = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-600/15 dark:bg-slate-400/10 dark:text-slate-300 dark:ring-slate-400/20',
    blue: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-400/10 dark:text-blue-300 dark:ring-blue-400/20',
    sky: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/20',
    emerald:
        'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
    amber: 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
    orange: 'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-400/10 dark:text-orange-300 dark:ring-orange-400/20',
    red: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/20',
    violet: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-400/10 dark:text-violet-300 dark:ring-violet-400/20',
};

/**
 * Return the soft-badge Tailwind classes for a color token.
 *
 * @param {string} token
 */
export function softTone(token) {
    return SOFT_TONES[token] ?? SOFT_TONES.slate;
}
