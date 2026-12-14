/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Sliders, LayoutGrid, List, Globe } from 'lucide-react';
import { LayoutView } from '../types/clock';

interface HeaderProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  onOpenAddCity: () => void;
  layoutView: LayoutView;
  onChangeLayoutView: (view: LayoutView) => void;
  isCompactMode: boolean;
  onToggleCompactMode: () => void;
  totalClocks: number;
}

export const Header: React.FC<HeaderProps> = ({
  isDarkMode,
  onToggleDarkMode,
  onOpenSettings,
  onOpenAddCity,
  layoutView,
  onChangeLayoutView,
  isCompactMode,
  onToggleCompactMode,
  totalClocks,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-black/95 backdrop-blur-md border-b border-slate-200/90 dark:border-zinc-800 transition-colors">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Main Header Bar */}
        <div className="min-h-14 sm:min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-6 flex-wrap">
          {/* Zone 1: Brand Wordmark & Hub Count */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <a
              href="./"
              className="flex items-center gap-2 text-slate-900 dark:text-white hover:opacity-90 transition-opacity select-none"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-sky-500/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20 dark:border-sky-400/20">
                <Globe className="w-4 h-4" />
              </div>
              <div className="flex items-baseline gap-1.5 sm:gap-2">
                <span className="text-base sm:text-lg font-bold tracking-tight leading-none">
                  Meridian
                </span>
                <span className="text-[11px] font-normal text-slate-400 dark:text-zinc-500 hidden md:inline">
                  World Time
                </span>
              </div>
            </a>

            {/* Total Clocks Counter */}
            <span
              className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 rounded-full border border-slate-200/60 dark:border-zinc-800 whitespace-nowrap"
              title={`${totalClocks} active clocks`}
            >
              {totalClocks} {totalClocks === 1 ? 'clock' : 'clocks'}
            </span>
          </div>

          {/* Zone 2: Desktop View Controls (Hidden on mobile, shown on md+ screens) */}
          <div className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-zinc-900/80 p-1 rounded-lg border border-slate-200/60 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => onChangeLayoutView('grid')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                layoutView === 'grid'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Switch to Grid View"
              aria-label="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutView('list')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                layoutView === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Switch to List View"
              aria-label="List view"
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <div className="w-px h-3.5 bg-slate-200 dark:bg-zinc-800 my-auto mx-0.5" />
            <button
              type="button"
              onClick={onToggleCompactMode}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isCompactMode
                  ? 'bg-sky-500 text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={isCompactMode ? 'Disable compact mode' : 'Enable compact mode (clean minimal cards)'}
              aria-label="Toggle compact mode"
            >
              <span>Compact</span>
              {isCompactMode && (
                <span className="text-[10px] bg-white/20 px-1 py-0.2 rounded font-bold">
                  ON
                </span>
              )}
            </button>
          </div>

          {/* Zone 3: Primary Actions (Add City, Settings, Dark Mode Toggle) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Add City Button */}
            <button
              type="button"
              onClick={onOpenAddCity}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 dark:bg-white dark:text-zinc-950 rounded-lg hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
              title="Add a world city"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Add City</span>
            </button>

            {/* Settings Modal Button */}
            <button
              type="button"
              onClick={onOpenSettings}
              className="p-1.5 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer shrink-0"
              title="Clock & Display Settings"
              aria-label="Clock and Display Settings"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* Dark Mode Toggle: Strictly "use 🌗 as the toggle icon. use as is. do not add any extra background for the icon" */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="bg-transparent hover:opacity-80 p-1 text-xl sm:text-2xl leading-none border-none outline-none cursor-pointer select-none transition-opacity flex items-center justify-center shrink-0 min-w-[32px] min-h-[32px]"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              🌗
            </button>
          </div>
        </div>

        {/* Mobile View Controls Toolbar (Visible on screens < md, providing easy thumb controls without horizontal scroll) */}
        <div className="flex md:hidden items-center justify-between gap-2 pb-2.5 pt-1 border-t border-slate-100 dark:border-zinc-800/60">
          {/* Segmented View Switcher: Grid vs List */}
          <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-zinc-900 p-0.5 rounded-lg border border-slate-200/60 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => onChangeLayoutView('grid')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                layoutView === 'grid'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
              title="Grid View"
              aria-label="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutView('list')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                layoutView === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
              title="List View"
              aria-label="List view"
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          {/* Compact Mode Quick Toggle Button */}
          <button
            type="button"
            onClick={onToggleCompactMode}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              isCompactMode
                ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300'
                : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900'
            }`}
            title="Toggle compact card layout"
            aria-label="Toggle compact mode"
          >
            <span>Compact</span>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                isCompactMode
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
              }`}
            >
              {isCompactMode ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
