/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, RotateCcw, Type, Layout, Clock, Calendar, Sliders, Sun, Moon } from 'lucide-react';
import {
  ClockSettings,
  DateFormatOption,
  FontSizeScale,
  ComponentSize,
  ClockStyle,
} from '../types/clock';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ClockSettings;
  onUpdateSettings: (newSettings: Partial<ClockSettings>) => void;
  onResetDefaults: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetDefaults,
}) => {
  if (!isOpen) return null;

  const dateFormats: { label: string; value: DateFormatOption; sample: string }[] = [
    { label: 'Weekday, Short Month, Day, Year', value: 'EEE, MMM d, yyyy', sample: 'Mon, Oct 27, 2026' },
    { label: 'Day, Short Month, Year', value: 'd MMM yyyy', sample: '27 Oct 2026' },
    { label: 'ISO Standard (YYYY-MM-DD)', value: 'yyyy-MM-dd', sample: '2026-10-27' },
    { label: 'Full Weekday and Month', value: 'EEEE, MMMM d', sample: 'Monday, October 27' },
    { label: 'US Numeric (MM/DD/YYYY)', value: 'MM/dd/yyyy', sample: '10/27/2026' },
    { label: 'International (DD/MM/YYYY)', value: 'dd/MM/yyyy', sample: '27/10/2026' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-[#09090b] border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-sky-500" />
            <h2 id="settings-modal-title" className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
              Clock & Display Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6 flex-1">
          {/* Section: Theme Mode */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Sun className="w-4 h-4 text-sky-500" />
                <span>Theme Mode</span>
              </label>
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                {settings.isDarkMode ? 'Dark Theme (Black)' : 'Light Theme'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ isDarkMode: false })}
                className={`flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                  !settings.isDarkMode
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-xs font-semibold'
                    : 'border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ isDarkMode: true })}
                className={`flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                  settings.isDarkMode
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-xs font-semibold'
                    : 'border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          {/* Section: Typography / Font Sizes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Type className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
                <span>Font Size Customisation</span>
              </label>
              <span className="text-xs text-slate-500 dark:text-zinc-400 capitalize">
                {settings.fontSizeScale} scale
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['compact', 'default', 'large', 'extra-large'] as FontSizeScale[]).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => onUpdateSettings({ fontSizeScale: scale })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-center capitalize cursor-pointer ${
                    settings.fontSizeScale === scale
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-xs'
                      : 'border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {scale === 'compact'
                    ? 'Compact'
                    : scale === 'default'
                    ? 'Default'
                    : scale === 'large'
                    ? 'Large'
                    : 'Extra Large'}
                </button>
              ))}
            </div>

            {/* Live Size Preview Box */}
            <div className="p-3 bg-slate-50 dark:bg-black border border-slate-200/60 dark:border-zinc-800 rounded-lg flex items-baseline justify-between flex-wrap gap-2">
              <span className="text-xs text-slate-500 dark:text-zinc-400">Preview:</span>
              <span
                className={`font-mono font-bold tabular-nums text-slate-900 dark:text-zinc-100 transition-all ${
                  settings.fontSizeScale === 'compact'
                    ? 'text-lg'
                    : settings.fontSizeScale === 'default'
                    ? 'text-2xl'
                    : settings.fontSizeScale === 'large'
                    ? 'text-3xl'
                    : 'text-4xl'
                }`}
              >
                {settings.is24Hour ? '14:28' : '02:28'}{settings.showSeconds ? ':45' : ''}{!settings.is24Hour ? ' PM' : ''}
              </span>
            </div>
          </div>

          {/* Section: Component Sizing */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Layout className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
                <span>Component Size & Density</span>
              </label>
              <span className="text-xs text-slate-500 dark:text-zinc-400 capitalize">
                {settings.componentSize}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['compact', 'comfortable', 'spacious'] as ComponentSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onUpdateSettings({ componentSize: size })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-center capitalize cursor-pointer ${
                    settings.componentSize === size
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-xs'
                      : 'border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Adjusts padding, card dimensions, clock dial radius, and spacing dynamically across all screens.
            </p>
          </div>

          {/* Section: Time Format (24h / 12h & Seconds) */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
              <span>Time Format & Display</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 12h vs 24h Toggle */}
              <div className="p-3 border border-slate-200 dark:border-zinc-800 rounded-lg flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                    Clock Standard
                  </div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    {settings.is24Hour ? '24-Hour (14:30)' : '12-Hour (2:30 PM)'}
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-900 p-1 rounded-md shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ is24Hour: false })}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      !settings.is24Hour
                        ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    12h
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ is24Hour: true })}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      settings.is24Hour
                        ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    24h
                  </button>
                </div>
              </div>

              {/* Show Seconds Toggle */}
              <div className="p-3 border border-slate-200 dark:border-zinc-800 rounded-lg flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                    Display Seconds
                  </div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    {settings.showSeconds ? 'Showing :ss' : 'Hidden'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ showSeconds: !settings.showSeconds })}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                    settings.showSeconds ? 'bg-sky-500' : 'bg-slate-300 dark:bg-zinc-800'
                  }`}
                  aria-label="Toggle show seconds"
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      settings.showSeconds ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Section: Clock Visual Style */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Clock Visual Style
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'digital', label: 'Digital Only' },
                  { id: 'dual', label: 'Dual (Dial + Digits)' },
                  { id: 'analog', label: 'Analog Primary' },
                ] as { id: ClockStyle; label: string }[]
              ).map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onUpdateSettings({ clockStyle: style.id })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-center cursor-pointer ${
                    settings.clockStyle === style.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-xs'
                      : 'border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section: Date Format Selection */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
              <span>Format of Date to be Displayed</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {dateFormats.map((fmt) => (
                <button
                  key={fmt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ dateFormat: fmt.value })}
                  className={`p-2.5 text-left rounded-lg border transition-all cursor-pointer ${
                    settings.dateFormat === fmt.value
                      ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/20 text-slate-900 dark:text-zinc-100 ring-1 ring-sky-500/30'
                      : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 font-mono">
                    {fmt.sample}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug mt-0.5">
                    {fmt.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Section: Compact Mode (City/Country, Flag, Time, Date only) */}
          <div className="p-3.5 border border-slate-200 dark:border-zinc-800 rounded-xl bg-slate-50/50 dark:bg-zinc-900/40 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <span>Compact Mode</span>
                {settings.isCompactMode && (
                  <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-950/60 px-1.5 py-0.5 rounded">
                    ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Displays only the city & country name, flag, time, and date. Hides dials, offsets, and extra badges.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ isCompactMode: !settings.isCompactMode })}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                settings.isCompactMode ? 'bg-sky-500' : 'bg-slate-300 dark:bg-zinc-800'
              }`}
              aria-label="Toggle compact mode"
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.isCompactMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Section: Extra Metadata Indicators */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                Card Indicators & Context
              </label>
              {settings.isCompactMode && (
                <span className="text-[11px] text-slate-400 dark:text-zinc-500 italic">
                  (Hidden while Compact Mode is active)
                </span>
              )}
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between gap-3 p-2.5 border border-slate-200 dark:border-zinc-800 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-900/40">
                <span className="text-xs text-slate-700 dark:text-zinc-300 leading-snug">
                  Relative Time Difference (e.g. +7h ahead / -3h behind)
                </span>
                <input
                  type="checkbox"
                  checked={settings.showRelativeOffset}
                  onChange={(e) => onUpdateSettings({ showRelativeOffset: e.target.checked })}
                  className="rounded text-sky-500 focus:ring-sky-400 accent-sky-500 cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-3 p-2.5 border border-slate-200 dark:border-zinc-800 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-900/40">
                <span className="text-xs text-slate-700 dark:text-zinc-300 leading-snug">
                  Solar Phase Indicator (☀️ Day / 🌙 Night / 🌅 Dawn)
                </span>
                <input
                  type="checkbox"
                  checked={settings.showDayNightIndicator}
                  onChange={(e) => onUpdateSettings({ showDayNightIndicator: e.target.checked })}
                  className="rounded text-sky-500 focus:ring-sky-400 accent-sky-500 cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-3 p-2.5 border border-slate-200 dark:border-zinc-800 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-900/40">
                <span className="text-xs text-slate-700 dark:text-zinc-300 leading-snug">
                  Business Working Hours Status (Mon-Fri 09:00 - 17:00)
                </span>
                <input
                  type="checkbox"
                  checked={settings.showWorkingHours}
                  onChange={(e) => onUpdateSettings({ showWorkingHours: e.target.checked })}
                  className="rounded text-sky-500 focus:ring-sky-400 accent-sky-500 cursor-pointer shrink-0"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-black">
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-white dark:text-zinc-950 rounded-lg hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
