/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ComponentSize } from '../types/clock';

interface AnalogClockProps {
  hourAngle: number;
  minuteAngle: number;
  secondAngle: number;
  solarPhase: 'day' | 'night' | 'dawn' | 'dusk';
  componentSize?: ComponentSize;
  size?: number;
  className?: string;
}

export const AnalogClock: React.FC<AnalogClockProps> = ({
  hourAngle,
  minuteAngle,
  secondAngle,
  solarPhase,
  componentSize = 'comfortable',
  size: explicitSize,
  className = '',
}) => {
  // Sizing based on componentSize setting or explicit size
  const sizeMap: Record<ComponentSize, number> = {
    compact: 52,
    comfortable: 64,
    spacious: 76,
  };
  const size = explicitSize || sizeMap[componentSize] || 64;
  const radius = size / 2;
  const center = radius;

  // 12 hour tick markers
  const ticks = Array.from({ length: 12 }).map((_, i) => {
    const angle = (i * 30 * Math.PI) / 180;
    const isMajor = i % 3 === 0;
    const tickLength = isMajor ? radius * 0.16 : radius * 0.1;
    const innerR = radius * 0.88 - tickLength;
    const outerR = radius * 0.88;

    const x1 = center + innerR * Math.sin(angle);
    const y1 = center - innerR * Math.cos(angle);
    const x2 = center + outerR * Math.sin(angle);
    const y2 = center - outerR * Math.cos(angle);

    return {
      key: i,
      x1,
      y1,
      x2,
      y2,
      isMajor,
    };
  });

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-label="Analog clock display"
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible select-none"
      >
        <defs>
          <radialGradient id={`clock-dial-gradient-${size}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--dial-center, rgba(255, 255, 255, 0.05))" />
            <stop offset="100%" stopColor="var(--dial-edge, rgba(0, 0, 0, 0.08))" />
          </radialGradient>
        </defs>

        {/* Dial Background */}
        <circle
          cx={center}
          cy={center}
          r={radius - 1.5}
          className="fill-slate-50 dark:fill-[#09090b] stroke-slate-200 dark:stroke-zinc-800"
          strokeWidth="1.5"
        />

        {/* Inner subtle track */}
        <circle
          cx={center}
          cy={center}
          r={radius * 0.9}
          className="fill-none stroke-slate-200/50 dark:stroke-zinc-800/70"
          strokeWidth="0.75"
        />

        {/* Ticks */}
        {ticks.map((t) => (
          <line
            key={t.key}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            className={
              t.isMajor
                ? 'stroke-slate-700 dark:stroke-zinc-200'
                : 'stroke-slate-300 dark:stroke-zinc-700'
            }
            strokeWidth={t.isMajor ? (size > 80 ? 2 : 1.5) : 1}
            strokeLinecap="round"
          />
        ))}

        {/* Center celestial hint */}
        <circle
          cx={center}
          cy={center * 0.65}
          r={radius * 0.08}
          className={
            solarPhase === 'night'
              ? 'fill-indigo-400/40 dark:fill-indigo-400/50'
              : solarPhase === 'dawn' || solarPhase === 'dusk'
              ? 'fill-amber-400/40 dark:fill-amber-400/50'
              : 'fill-amber-500/50 dark:fill-amber-400/60'
          }
        />

        {/* Hour Hand */}
        <line
          x1={center}
          y1={center}
          x2={center + radius * 0.5 * Math.sin((hourAngle * Math.PI) / 180)}
          y2={center - radius * 0.5 * Math.cos((hourAngle * Math.PI) / 180)}
          className="stroke-slate-800 dark:stroke-neutral-100"
          strokeWidth={size > 80 ? 3 : 2.5}
          strokeLinecap="round"
        />

        {/* Minute Hand */}
        <line
          x1={center}
          y1={center}
          x2={center + radius * 0.72 * Math.sin((minuteAngle * Math.PI) / 180)}
          y2={center - radius * 0.72 * Math.cos((minuteAngle * Math.PI) / 180)}
          className="stroke-slate-700 dark:stroke-neutral-300"
          strokeWidth={size > 80 ? 2 : 1.75}
          strokeLinecap="round"
        />

        {/* Second Hand (Accent color) */}
        <line
          x1={center - radius * 0.15 * Math.sin((secondAngle * Math.PI) / 180)}
          y1={center + radius * 0.15 * Math.cos((secondAngle * Math.PI) / 180)}
          x2={center + radius * 0.82 * Math.sin((secondAngle * Math.PI) / 180)}
          y2={center - radius * 0.82 * Math.cos((secondAngle * Math.PI) / 180)}
          className="stroke-rose-500 dark:stroke-rose-400"
          strokeWidth={1}
          strokeLinecap="round"
        />

        {/* Center Cap Pin */}
        <circle
          cx={center}
          cy={center}
          r={size > 80 ? 3 : 2.5}
          className="fill-rose-500 dark:fill-rose-400"
        />
        <circle
          cx={center}
          cy={center}
          r={1}
          className="fill-white dark:fill-neutral-900"
        />
      </svg>
    </div>
  );
};
