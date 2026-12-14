/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  GripVertical,
  Trash2,
  ChevronUp,
  ChevronDown,
  Pin,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Briefcase,
} from 'lucide-react';
import { WorldCity, ClockSettings } from '../types/clock';
import { computeClockTime } from '../utils/timeUtils';
import { AnalogClock } from './AnalogClock';
import { CircularFlag, CircularFlagSize } from './CircularFlag';

interface ClockCardProps {
  city: WorldCity;
  index: number;
  totalCount: number;
  currentDate: Date;
  settings: ClockSettings;
  localTimezone: string;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnter: (e: React.DragEvent, index: number) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  onRemove: (id: string) => void;
  onTogglePin?: (id: string) => void;
}

export const ClockCard: React.FC<ClockCardProps> = ({
  city,
  index,
  totalCount,
  currentDate,
  settings,
  localTimezone,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDrop,
  onDragEnd,
  onMoveUp,
  onMoveDown,
  onRemove,
  onTogglePin,
}) => {
  const timeInfo = computeClockTime(
    currentDate,
    city.timezone,
    settings,
    localTimezone
  );

  // Component size styling classes
  const cardPaddingClasses: Record<string, string> = {
    compact: 'p-3 sm:p-3.5',
    comfortable: 'p-4 sm:p-4.5',
    spacious: 'p-4.5 sm:p-5.5',
  };
  const cardSpacing = cardPaddingClasses[settings.componentSize] || cardPaddingClasses.comfortable;

  // Circular flag size mapped to component density
  const flagSizeMap: Record<string, CircularFlagSize> = {
    compact: 'sm',
    comfortable: 'md',
    spacious: 'lg',
  };
  const flagSize = flagSizeMap[settings.componentSize] || 'md';

  // Analog dial size mapped to component density
  const dialSizeMap: Record<string, number> = {
    compact: 48,
    comfortable: 56,
    spacious: 64,
  };
  const dialSize = dialSizeMap[settings.componentSize] || 56;

  // Font size scaling classes for the primary digital time
  const timeFontSizeClasses: Record<string, string> = {
    compact: 'text-xl sm:text-2xl',
    default: 'text-2xl sm:text-[1.75rem]',
    large: 'text-[1.75rem] sm:text-3xl',
    'extra-large': 'text-3xl sm:text-[2.25rem]',
  };
  const timeSizeClass = timeFontSizeClasses[settings.fontSizeScale] || timeFontSizeClasses.default;

  // Header city name font size
  const cityFontSizeClasses: Record<string, string> = {
    compact: 'text-sm sm:text-[15px]',
    default: 'text-[15px] sm:text-base',
    large: 'text-base sm:text-lg',
    'extra-large': 'text-lg sm:text-xl',
  };
  const citySizeClass = cityFontSizeClasses[settings.fontSizeScale] || cityFontSizeClasses.default;

  const solarIcons = {
    day: <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />,
    night: <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" aria-hidden="true" />,
    dawn: <Sunrise className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />,
    dusk: <Sunset className="w-3.5 h-3.5 text-orange-400 shrink-0" aria-hidden="true" />,
  };

  const solarLabels = {
    day: 'Daytime',
    night: 'Nighttime',
    dawn: 'Dawn',
    dusk: 'Dusk',
  };

  const displayCityTitle = city.customLabel || city.city;
  const displaySubtitle = city.state ? `${city.state}, ${city.country}` : city.country;
  const isListView = settings.layoutView === 'list';

  // Shared Digital Time Readout
  const renderDigitalTime = (alignRight = false) => (
    <div className={`flex items-baseline gap-1 flex-wrap ${alignRight ? 'justify-end' : 'justify-start'}`}>
      <span
        className={`font-mono font-bold tracking-tight text-slate-900 dark:text-zinc-50 tabular-nums leading-none ${timeSizeClass}`}
      >
        {timeInfo.hoursStr}:{timeInfo.minutesStr}
        {settings.showSeconds && (
          <span className="text-slate-500 dark:text-zinc-400 text-[0.65em] font-medium ml-0.5">
            :{timeInfo.secondsStr}
          </span>
        )}
      </span>
      {!settings.is24Hour && (
        <span className="font-semibold text-xs text-slate-500 dark:text-zinc-400 uppercase tracking-wider ml-0.5">
          {timeInfo.periodStr}
        </span>
      )}
    </div>
  );

  // Shared Date + Relative Day Tag
  const renderDateBlock = (alignRight = false) => (
    <div
      className={`text-xs font-medium text-slate-500 dark:text-zinc-400 flex items-center gap-1.5 flex-wrap leading-snug ${
        alignRight ? 'justify-end text-right' : 'justify-start text-left'
      }`}
    >
      <span>{timeInfo.dateString}</span>
      {timeInfo.isTomorrow && (
        <span className="text-sky-600 dark:text-sky-400 font-semibold text-[11px]">
          (Tomorrow)
        </span>
      )}
      {timeInfo.isYesterday && (
        <span className="text-amber-600 dark:text-amber-400 font-semibold text-[11px]">
          (Yesterday)
        </span>
      )}
    </div>
  );

  // Shared Location Block paired with Top-Left Circular Flag
  const renderTopLeftIdentity = () => (
    <div className="flex items-start gap-3 min-w-0 flex-1">
      <CircularFlag
        countryCode={city.countryCode}
        country={city.country}
        fallbackEmoji={city.flag}
        size={flagSize}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3
            className={`font-bold tracking-tight text-slate-900 dark:text-zinc-100 leading-snug break-words ${citySizeClass}`}
          >
            {displayCityTitle}
          </h3>
          {city.isPinned && (
            <span
              className="text-amber-500 dark:text-amber-400 shrink-0 inline-flex items-center"
              title="Pinned Primary Location"
              aria-label="Pinned Primary Location"
            >
              <Pin className="w-3.5 h-3.5 fill-current" />
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed break-words">
          <span className="font-medium text-slate-700 dark:text-zinc-300">
            {displaySubtitle}
          </span>
          {!settings.isCompactMode && settings.showUtcOffset && (
            <>
              <span className="mx-1.5 text-slate-300 dark:text-zinc-700" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap">{timeInfo.utcOffsetFormatted}</span>
            </>
          )}
        </p>
      </div>
    </div>
  );

  const dragHandle = (
    <div
      className="cursor-grab active:cursor-grabbing p-1 -mr-1 -mt-0.5 text-slate-400 dark:text-zinc-600 hover:text-slate-600 dark:hover:text-zinc-300 transition-colors shrink-0 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-900"
      title="Drag to reorder"
      aria-label="Drag to reorder"
    >
      <GripVertical className="w-4 h-4" />
    </div>
  );

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnter={(e) => onDragEnter(e, index)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, index)}
      onDragEnd={onDragEnd}
      className={`group relative bg-white dark:bg-[#09090b] border transition-all duration-150 rounded-2xl select-none flex flex-col justify-between gap-3 ${cardSpacing} ${
        isDragging
          ? 'opacity-40 border-dashed border-sky-500 scale-[0.98]'
          : isDragOver
          ? 'border-sky-500 ring-2 ring-sky-500/30 dark:ring-sky-400/20 translate-y-[-2px]'
          : 'border-slate-200/90 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 shadow-xs'
      }`}
      aria-label={`Clock for ${city.city}, ${city.country}`}
    >
      {isListView ? (
        /* LIST VIEW: Top-left Circular Flag + Identity on Left, Time/Dial & Drag Handle on Right */
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5 w-full">
          <div className="flex items-start justify-between gap-2.5 min-w-0 flex-1">
            {renderTopLeftIdentity()}
            <div className="sm:hidden">{dragHandle}</div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3.5 shrink-0">
            {settings.clockStyle === 'analog' && !settings.isCompactMode ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col sm:items-end gap-0.5">
                  <div className="font-mono font-bold text-base sm:text-lg text-slate-900 dark:text-zinc-100 tabular-nums">
                    {timeInfo.timeString}
                  </div>
                  {renderDateBlock(false)}
                </div>
                <AnalogClock
                  hourAngle={timeInfo.hourAngle}
                  minuteAngle={timeInfo.minuteAngle}
                  secondAngle={timeInfo.secondAngle}
                  solarPhase={timeInfo.solarPhase}
                  componentSize={settings.componentSize}
                  size={dialSize}
                />
              </div>
            ) : settings.clockStyle === 'dual' && !settings.isCompactMode ? (
              <div className="flex items-center gap-3.5">
                <AnalogClock
                  hourAngle={timeInfo.hourAngle}
                  minuteAngle={timeInfo.minuteAngle}
                  secondAngle={timeInfo.secondAngle}
                  solarPhase={timeInfo.solarPhase}
                  componentSize={settings.componentSize}
                  size={dialSize}
                />
                <div className="flex flex-col sm:items-end gap-1">
                  {renderDigitalTime(false)}
                  {renderDateBlock(false)}
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:items-end gap-1">
                {renderDigitalTime(false)}
                {renderDateBlock(false)}
              </div>
            )}

            <div className="hidden sm:block">{dragHandle}</div>
          </div>
        </div>
      ) : (
        /* GRID VIEW: Top-left Circular Flag + Full-width Location Header, Dedicated Time/Dial Band below */
        <>
          {/* Top Row: Top-left circular flag + city/country identity + top-right drag handle */}
          <div className="flex items-start justify-between gap-2 w-full">
            {renderTopLeftIdentity()}
            {dragHandle}
          </div>

          {/* Primary Time / Analog Dial Band */}
          <div className="w-full pt-0.5">
            {settings.clockStyle === 'analog' && !settings.isCompactMode ? (
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="font-mono font-bold text-lg sm:text-xl text-slate-900 dark:text-zinc-100 tabular-nums">
                    {timeInfo.timeString}
                  </div>
                  {renderDateBlock(false)}
                </div>
                <AnalogClock
                  hourAngle={timeInfo.hourAngle}
                  minuteAngle={timeInfo.minuteAngle}
                  secondAngle={timeInfo.secondAngle}
                  solarPhase={timeInfo.solarPhase}
                  componentSize={settings.componentSize}
                  size={dialSize + 6}
                />
              </div>
            ) : settings.clockStyle === 'dual' && !settings.isCompactMode ? (
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <AnalogClock
                  hourAngle={timeInfo.hourAngle}
                  minuteAngle={timeInfo.minuteAngle}
                  secondAngle={timeInfo.secondAngle}
                  solarPhase={timeInfo.solarPhase}
                  componentSize={settings.componentSize}
                  size={dialSize}
                />
                <div className="flex flex-col items-end gap-1 ml-auto">
                  {renderDigitalTime(true)}
                  {renderDateBlock(true)}
                </div>
              </div>
            ) : (
              <div className="flex items-baseline justify-between gap-x-3 gap-y-1.5 flex-wrap">
                {renderDigitalTime(false)}
                {renderDateBlock(false)}
              </div>
            )}
          </div>
        </>
      )}

      {/* SECONDARY ROW: Context Metadata on Left, Actions on Right (Hidden in Compact Mode) */}
      {!settings.isCompactMode && (
        <div className="pt-2.5 border-t border-slate-100 dark:border-zinc-800/70 flex items-center justify-between gap-2 flex-wrap text-xs text-slate-500 dark:text-zinc-400">
          {/* Status Metadata: Relative Time · Solar Phase · Office Hours */}
          <div className="flex items-center gap-x-2 gap-y-1 min-w-0 flex-wrap">
            {settings.showRelativeOffset && (
              <span
                className={`font-medium ${
                  timeInfo.relativeText === 'Local time'
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-slate-600 dark:text-zinc-300'
                }`}
              >
                {timeInfo.relativeText}
              </span>
            )}

            {settings.showRelativeOffset && settings.showDayNightIndicator && (
              <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">·</span>
            )}

            {settings.showDayNightIndicator && (
              <span className="inline-flex items-center gap-1">
                {solarIcons[timeInfo.solarPhase]}
                <span>{solarLabels[timeInfo.solarPhase]}</span>
              </span>
            )}

            {settings.showWorkingHours && (
              <>
                {(settings.showRelativeOffset || settings.showDayNightIndicator) && (
                  <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">·</span>
                )}
                <span
                  className={`inline-flex items-center gap-1 ${
                    timeInfo.isWorkingHours
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : 'text-slate-400 dark:text-zinc-500'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  <span>{timeInfo.isWorkingHours ? 'In office (9-17)' : 'Off hours'}</span>
                </span>
              </>
            )}
          </div>

          {/* Action Buttons: Move Up, Move Down, Pin, Delete */}
          <div className="flex items-center gap-0.5 shrink-0 ml-auto">
            {onMoveUp && index > 0 && (
              <button
                type="button"
                onClick={() => onMoveUp(index)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                title="Move up"
                aria-label={`Move ${city.city} up`}
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            )}
            {onMoveDown && index < totalCount - 1 && (
              <button
                type="button"
                onClick={() => onMoveDown(index)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                title="Move down"
                aria-label={`Move ${city.city} down`}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            )}
            {onTogglePin && (
              <button
                type="button"
                onClick={() => onTogglePin(city.id)}
                className={`p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer ${
                  city.isPinned
                    ? 'text-amber-500 hover:text-amber-600 dark:text-amber-400'
                    : 'text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300'
                }`}
                title={city.isPinned ? 'Unpin location' : 'Pin to top'}
                aria-label={city.isPinned ? 'Unpin location' : 'Pin to top'}
              >
                <Pin className={`w-3.5 h-3.5 ${city.isPinned ? 'fill-current' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => onRemove(city.id)}
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              title="Remove clock"
              aria-label={`Remove clock for ${city.city}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
