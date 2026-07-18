import { useEffect, useMemo, useRef } from 'react';

/**
 * Returns a debounced version of `callback` that only fires after `delay` ms
 * of inactivity. The latest callback is always used (kept in a ref) so we never
 * capture stale closures, and the pending timer is cleared on unmount.
 *
 * @template {(...args: any[]) => void} T
 * @param {T} callback
 * @param {number} delay
 */
export function useDebouncedCallback(callback, delay = 300) {
    const callbackRef = useRef(callback);
    const timeoutRef = useRef(null);

    // Keep the ref pointing at the most recent callback each render.
    useEffect(() => {
        callbackRef.current = callback;
    });

    // Clear any pending timer when the component unmounts.
    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    return useMemo(() => {
        function debounced(...args) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(
                () => callbackRef.current(...args),
                delay,
            );
        }

        debounced.cancel = () => clearTimeout(timeoutRef.current);

        return debounced;
    }, [delay]);
}
