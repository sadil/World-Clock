/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { WorldCity, ClockSettings, LayoutView } from "./types/clock";
import {
  loadCachedCities,
  saveCachedCities,
  loadCachedSettings,
  saveCachedSettings,
  deduplicateCities,
  DEFAULT_SETTINGS,
} from "./utils/storage";
import { DEFAULT_INITIAL_CITIES } from "./data/cities";
import { getCityCountryKey } from "./services/geocoding";
import { Header } from "./components/Header";
import { ClockCard } from "./components/ClockCard";
import { TimeScrubber } from "./components/TimeScrubber";
import { SettingsModal } from "./components/SettingsModal";
import { AddCityModal } from "./components/AddCityModal";
import { Plus, RotateCcw, Clock } from "lucide-react";

export default function App() {
  // 1. Persistent State (automatically deduplicated)
  const [cities, setCities] = useState<WorldCity[]>(() => deduplicateCities(loadCachedCities()));
  const [settings, setSettings] = useState<ClockSettings>(() => loadCachedSettings());

  // 2. Real-time Clock State
  const [liveDate, setLiveDate] = useState<Date>(new Date());
  const [timeOffsetMinutes, setTimeOffsetMinutes] = useState<number>(0);
  const [isPlannerOpen, setIsPlannerOpen] = useState<boolean>(false);

  // 3. Modals State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddCityOpen, setIsAddCityOpen] = useState(false);

  // 4. Drag & Drop State
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // 5. Toast / Undo State
  const [lastRemovedCity, setLastRemovedCity] = useState<{ city: WorldCity; index: number } | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  // Local Timezone detection
  const [localTimezone, setLocalTimezone] = useState<string>("UTC");

  useEffect(() => {
    try {
      setLocalTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    } catch {
      setLocalTimezone("UTC");
    }
  }, []);

  // Sync Dark Mode class with root HTML document (Black-based theme)
  useEffect(() => {
    const root = document.documentElement;
    if (settings.isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    saveCachedSettings(settings);
  }, [settings]);

  // Save cities whenever order or items change, automatically deduplicated
  useEffect(() => {
    saveCachedCities(cities);
  }, [cities]);

  // Real-time clock interval (updates every 1000ms)
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Effective Date computed with time scrubber offset
  const effectiveDate = new Date(liveDate.getTime() + timeOffsetMinutes * 60 * 1000);

  // Dark Mode Toggle
  const handleToggleDarkMode = () => {
    setSettings((prev) => ({
      ...prev,
      isDarkMode: !prev.isDarkMode,
    }));
  };

  // Update Settings
  const handleUpdateSettings = (newSettings: Partial<ClockSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      saveCachedSettings(updated);
      return updated;
    });
  };

  // Reset Settings to Defaults
  const handleResetDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
    saveCachedSettings(DEFAULT_SETTINGS);
  };

  // Add City with Automatic Duplicate Prevention (matching ID or City + State + Country)
  const handleAddCity = (newCity: WorldCity) => {
    setCities((prev) => {
      const newKey = getCityCountryKey(newCity.city, newCity.country, newCity.state);
      const isAlreadyPresent = prev.some(
        (c) =>
          c.id === newCity.id ||
          getCityCountryKey(c.city, c.country, c.state) === newKey
      );
      if (isAlreadyPresent) {
        return prev;
      }
      return [...prev, newCity];
    });
  };

  // Remove City with Undo support
  const handleRemoveCity = (id: string) => {
    const targetIdx = cities.findIndex((c) => c.id === id);
    if (targetIdx !== -1) {
      const removed = cities[targetIdx];
      setLastRemovedCity({ city: removed, index: targetIdx });
      setCities((prev) => prev.filter((c) => c.id !== id));

      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = window.setTimeout(() => {
        setLastRemovedCity(null);
      }, 5000);
    }
  };

  // Undo Remove
  const handleUndoRemove = () => {
    if (lastRemovedCity) {
      setCities((prev) => {
        const key = getCityCountryKey(lastRemovedCity.city.city, lastRemovedCity.city.country, lastRemovedCity.city.state);
        if (prev.some((c) => getCityCountryKey(c.city, c.country, c.state) === key)) {
          return prev;
        }
        const copy = [...prev];
        copy.splice(lastRemovedCity.index, 0, lastRemovedCity.city);
        return copy;
      });
      setLastRemovedCity(null);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    }
  };

  // Toggle Pin
  const handleTogglePin = (id: string) => {
    setCities((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c))
    );
  };

  // Accessible Reorder Up
  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    setCities((prev) => {
      const copy = [...prev];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  // Accessible Reorder Down
  const handleMoveDown = (index: number) => {
    if (index >= cities.length - 1) return;
    setCities((prev) => {
      const copy = [...prev];
      const temp = copy[index + 1];
      copy[index + 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragEnter = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    setCities((prev) => {
      const copy = [...prev];
      const [draggedItem] = copy.splice(draggedIndex, 1);
      copy.splice(dropIndex, 0, draggedItem);
      return copy;
    });

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Layout View Switcher
  const handleChangeLayoutView = (view: LayoutView) => {
    handleUpdateSettings({ layoutView: view });
  };

  // Grid responsiveness mapping based on ComponentSize setting (sized to prevent any text truncation)
  const gridClasses: Record<string, string> = {
    compact:
      "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5",
    comfortable:
      "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5",
    spacious:
      "grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6",
  };

  const activeGridClass = gridClasses[settings.componentSize] || gridClasses.comfortable;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-zinc-100 flex flex-col transition-colors selection:bg-sky-500/20 w-full max-w-full overflow-x-hidden">
      {/* Top Bar Header */}
      <Header
        isDarkMode={settings.isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAddCity={() => setIsAddCityOpen(true)}
        layoutView={settings.layoutView}
        onChangeLayoutView={handleChangeLayoutView}
        isCompactMode={settings.isCompactMode}
        onToggleCompactMode={() => handleUpdateSettings({ isCompactMode: !settings.isCompactMode })}
        totalClocks={cities.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-7 flex flex-col gap-4 sm:gap-5 min-w-0">
        {/* Sub-header / Status Toolbar */}
        <div className="flex flex-col gap-3">
          <TimeScrubber
            offsetMinutes={timeOffsetMinutes}
            onOffsetChange={setTimeOffsetMinutes}
            baseLiveDate={liveDate}
            onResetToLive={() => setTimeOffsetMinutes(0)}
            isOpen={isPlannerOpen}
            onToggleOpen={() => setIsPlannerOpen(!isPlannerOpen)}
          />
        </div>

        {/* Empty State */}
        {cities.length === 0 ? (
          <div className="my-16 flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-300 dark:border-zinc-800 rounded-2xl bg-white/50 dark:bg-[#09090b]/50 max-w-lg mx-auto">
            <div className="p-3 bg-sky-500/10 text-sky-500 rounded-full mb-4">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-1">
              No clocks selected
            </h3>
            <p className="text-sm text-slate-500 dark:text-zinc-400 mb-5 max-w-sm">
              Build your custom world clock board by selecting countries and major cities across the globe.
            </p>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => setIsAddCityOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-white dark:text-zinc-950 rounded-lg hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First City</span>
              </button>
              <button
                type="button"
                onClick={() => setCities(DEFAULT_INITIAL_CITIES)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Load Default Hubs</span>
              </button>
            </div>
          </div>
        ) : (
          /* Clocks Container: Grid or List view */
          <div
            className={
              settings.layoutView === "grid"
                ? activeGridClass
                : "flex flex-col gap-3 max-w-4xl mx-auto w-full"
            }
          >
            {cities.map((city, idx) => (
              <ClockCard
                key={city.id}
                city={city}
                index={idx}
                totalCount={cities.length}
                currentDate={effectiveDate}
                settings={settings}
                localTimezone={localTimezone}
                isDragging={draggedIndex === idx}
                isDragOver={dragOverIndex === idx}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onRemove={handleRemoveCity}
                onTogglePin={handleTogglePin}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Undo Toast */}
      {lastRemovedCity && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-50 flex items-center justify-between sm:justify-start gap-3 px-4 py-3 bg-slate-900 dark:bg-zinc-900 text-white border border-slate-800 dark:border-zinc-700 rounded-xl shadow-xl animate-in slide-in-from-bottom-3 duration-200 max-w-md">
          <span className="text-xs leading-relaxed">
            Removed <strong className="font-semibold">{lastRemovedCity.city.city}</strong> ({lastRemovedCity.city.country})
          </span>
          <button
            type="button"
            onClick={handleUndoRemove}
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 underline underline-offset-2 transition-colors cursor-pointer shrink-0"
          >
            Undo
          </button>
        </div>
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetDefaults={handleResetDefaults}
      />

      {/* Add City Modal */}
      <AddCityModal
        isOpen={isAddCityOpen}
        onClose={() => setIsAddCityOpen(false)}
        selectedCities={cities}
        onAddCity={handleAddCity}
        onRemoveCity={handleRemoveCity}
        currentDate={effectiveDate}
        is24Hour={settings.is24Hour}
      />
    </div>
  );
}
