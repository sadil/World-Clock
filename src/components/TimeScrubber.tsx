/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RotateCcw, Clock, ChevronDown, ChevronUp } from 'lucide-react';

interface TimeScrubberProps {
  offsetMinutes: number;
  onOffsetChange: (offset: number) => void;
  baseLiveDate: Date;
  onResetToLive: () => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const TimeScrubber: React.FC<TimeScrubberProps> = ({
  offsetMinutes,
  onOffsetChange,
  baseLiveDate,
  onResetToLive,
  isOpen,
  onToggleOpen,
}) => {
  const isTimeTraveling = offsetMinutes !== 0;

  // Compute the preview target time in user's local timezone
  const previewDate = new Date(baseLiveDate.getTime() + offsetMinutes * 60 * 1000);

  const formattedPreview = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(previewDate);

  const formatOffsetLabel = () => {
    if (offsetMinutes === 0) return 'Live Real-time';
    const sign = offsetMinutes > 0 ? '+' : '-';
    const abs = Math.abs(offsetMinutes);
    const hrs = Math.floor(abs / 60);
    const mins = abs % 60;
    if (hrs === 0) return `${sign}${mins}m`;
    if (mins === 0) return `${sign}${hrs}h`;
    return `${sign}${hrs}h ${mins}m`;
  };

  return (
    <div className="bg-slate-50 dark:bg-[#09090b] border border-slate-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4 transition-all w-full max-w-full">
      <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
        {/* Left: Mode Title & Current Target Time */}
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <button
            type="button"
            onClick={onToggleOpen}
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-zinc-200 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer select-none text-left"
          >
            <Clock className="w-4 h-4 text-sky-500 shrink-0" />
            <span>Timezone Planner / Time Travel</span>
            {isOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </button>

          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">·</span>

          {/* Status Label */}
          <span
            className={`text-xs font-medium whitespace-nowrap ${
              isTimeTraveling
                ? 'text-amber-600 dark:text-amber-400 font-semibold'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {formatOffsetLabel()}
          </span>
        </div>

        {/* Right: Reset to Live Time or Quick Steppers */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isTimeTraveling ? (
            <button
              type="button"
              onClick={onResetToLive}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/60 rounded-md hover:bg-amber-500/20 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 shrink-0" />
              <span>Reset to Live</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleOpen}
              className="text-xs text-sky-600 dark:text-sky-400 hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>{isOpen ? 'Close' : 'Plan Meeting'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Expanded Slider Controls */}
      {isOpen && (
        <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-zinc-800">
          <div className="flex flex-col gap-3">
            {/* Range Slider (-12 hours to +24 hours: -720 to +1440 minutes) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>-12h</span>
                <span className="font-semibold text-slate-900 dark:text-zinc-100 font-mono text-center">
                  {formattedPreview}
                </span>
                <span>+24h</span>
              </div>
              <input
                type="range"
                min="-720"
                max="1440"
                step="15"
                value={offsetMinutes}
                onChange={(e) => onOffsetChange(parseInt(e.target.value, 10))}
                className="w-full accent-sky-500 dark:accent-sky-400 cursor-pointer h-2 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none"
                aria-label="Time scrubber slider"
              />
            </div>

            {/* Quick Offset Presets */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => onOffsetChange(Math.max(-720, offsetMinutes - 60))}
                  className="px-2 py-0.5 text-xs rounded border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  -1h
                </button>
                <button
                  type="button"
                  onClick={() => onOffsetChange(Math.max(-720, offsetMinutes - 30))}
                  className="px-2 py-0.5 text-xs rounded border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  -30m
                </button>
                <button
                  type="button"
                  onClick={() => onOffsetChange(0)}
                  className="px-2 py-0.5 text-xs rounded border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Now
                </button>
                <button
                  type="button"
                  onClick={() => onOffsetChange(Math.min(1440, offsetMinutes + 30))}
                  className="px-2 py-0.5 text-xs rounded border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  +30m
                </button>
                <button
                  type="button"
                  onClick={() => onOffsetChange(Math.min(1440, offsetMinutes + 60))}
                  className="px-2 py-0.5 text-xs rounded border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  +1h
                </button>
                <button
                  type="button"
                  onClick={() => onOffsetChange(Math.min(1440, offsetMinutes + 180))}
                  className="px-2 py-0.5 text-xs rounded border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  +3h
                </button>
              </div>

              <div className="text-[11px] text-slate-400 dark:text-zinc-500 whitespace-nowrap">
                15 min steps
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
