import { useId } from 'react';
import { cn } from '@/lib/utils';

const CONTROL =
    'block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-brand-600 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700';

const ERROR_RING = 'ring-red-400 focus:ring-red-500';

/**
 * Labelled form-field wrapper: renders the label, the control (via children)
 * and the validation error underneath. Pairs with Inertia's `useForm().errors`.
 */
export function Field({ label, error, hint, required, htmlFor, children, className }) {
    return (
        <div className={cn('space-y-1.5', className)}>
            {label && (
                <label
                    htmlFor={htmlFor}
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                    {label}
                    {required && <span className="ml-0.5 text-red-500">*</span>}
                </label>
            )}
            {children}
            {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
            {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
        </div>
    );
}

export function Input({ label, error, hint, required, className, id, ...props }) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <Field label={label} error={error} hint={hint} required={required} htmlFor={inputId}>
            <input
                id={inputId}
                className={cn(CONTROL, error && ERROR_RING, className)}
                {...props}
            />
        </Field>
    );
}

export function Textarea({ label, error, hint, required, className, id, rows = 5, ...props }) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <Field label={label} error={error} hint={hint} required={required} htmlFor={inputId}>
            <textarea
                id={inputId}
                rows={rows}
                className={cn(CONTROL, error && ERROR_RING, className)}
                {...props}
            />
        </Field>
    );
}

/**
 * Native <select> styled to match. `options` is an array of { value, label }.
 * `placeholder`, when set, renders a leading empty option.
 */
export function Select({
    label,
    error,
    hint,
    required,
    className,
    id,
    options = [],
    placeholder,
    ...props
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <Field label={label} error={error} hint={hint} required={required} htmlFor={inputId}>
            <select
                id={inputId}
                className={cn(CONTROL, 'pr-9', error && ERROR_RING, className)}
                {...props}
            >
                {placeholder != null && <option value="">{placeholder}</option>}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </Field>
    );
}
