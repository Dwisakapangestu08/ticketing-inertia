import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { softTone } from '@/lib/tone';

/**
 * A single KPI tile: icon chip + big number + label.
 *
 * @param {{ label: string, value: number|string, icon: React.ComponentType<any>, tone?: string, hint?: string }} props
 */
export function StatCard({ label, value, icon: IconComponent, tone = 'slate', hint }) {
    return (
        <Card className="p-4">
            <div className="flex items-center gap-3">
                <span
                    className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
                        softTone(tone),
                    )}
                >
                    <IconComponent className="size-5" />
                </span>
                <div className="min-w-0">
                    <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                        {value}
                    </p>
                    <p className="truncate text-xs font-medium text-slate-500">{label}</p>
                </div>
            </div>
            {hint && <p className="mt-2 text-xs text-slate-400">{hint}</p>}
        </Card>
    );
}
