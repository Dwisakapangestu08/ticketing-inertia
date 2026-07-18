import { useId } from 'react';
import { formatDate } from '@/lib/format';

/**
 * Dependency-free SVG area chart for the 14-day ticket-volume trend.
 * Uses a viewBox so it scales fluidly to its container width.
 *
 * @param {{ data: Array<{date: string, total: number}> }} props
 */
export function VolumeChart({ data }) {
    const gradientId = useId();

    const width = 600;
    const height = 170;
    const padding = { top: 12, right: 4, bottom: 22, left: 4 };
    const innerW = width - padding.left - padding.right;
    const innerH = height - padding.top - padding.bottom;

    const max = Math.max(1, ...data.map((d) => d.total));
    const stepX = data.length > 1 ? innerW / (data.length - 1) : 0;

    const points = data.map((d, i) => ({
        x: padding.left + i * stepX,
        y: padding.top + innerH - (d.total / max) * innerH,
        ...d,
    }));

    const line = points
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
        .join(' ');
    const area = `${line} L ${points.at(-1).x} ${padding.top + innerH} L ${points[0].x} ${padding.top + innerH} Z`;
    const total = data.reduce((sum, d) => sum + d.total, 0);
    const last = points.at(-1);

    return (
        <div>
            <div className="mb-3 flex items-baseline justify-between">
                <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                    {total}
                </p>
                <p className="text-xs text-slate-400">last 14 days</p>
            </div>

            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full"
                role="img"
                aria-label="Ticket volume, last 14 days"
            >
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="0%"
                            stopColor="var(--color-brand-500)"
                            stopOpacity="0.3"
                        />
                        <stop
                            offset="100%"
                            stopColor="var(--color-brand-500)"
                            stopOpacity="0"
                        />
                    </linearGradient>
                </defs>

                <path d={area} fill={`url(#${gradientId})`} />
                <path
                    d={line}
                    fill="none"
                    stroke="var(--color-brand-600)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />

                <circle
                    cx={last.x}
                    cy={last.y}
                    r="3.5"
                    fill="var(--color-brand-600)"
                    stroke="white"
                    strokeWidth="1.5"
                />

                {/* Sparse x-axis labels: first, middle, last */}
                {[0, Math.floor(data.length / 2), data.length - 1].map((i) => (
                    <text
                        key={i}
                        x={Math.min(Math.max(points[i].x, 18), width - 18)}
                        y={height - 6}
                        textAnchor="middle"
                        className="fill-slate-400 text-[10px]"
                    >
                        {formatDate(data[i].date).replace(/,.*/, '')}
                    </text>
                ))}
            </svg>
        </div>
    );
}
