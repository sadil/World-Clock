/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Search, X, Check, Plus, Globe, Loader2 } from "lucide-react";
import { WorldCity } from "../types/clock";
import { searchOpenMeteoCities, getCityCountryKey } from "../services/geocoding";
import { POPULAR_OPENMETEO_CITIES } from "../data/cities";
import { CircularFlag } from "./CircularFlag";

interface AddCityModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCities: WorldCity[];
  onAddCity: (city: WorldCity) => void;
  onRemoveCity: (id: string) => void;
  currentDate: Date;
  is24Hour: boolean;
}

export const AddCityModal: React.FC<AddCityModalProps> = ({
  isOpen,
  onClose,
  selectedCities,
  onAddCity,
  onRemoveCity,
  currentDate,
  is24Hour,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<WorldCity[]>(POPULAR_OPENMETEO_CITIES);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const debounceTimeoutRef = useRef<number | null>(null);

  // Set of currently selected normalized keys for O(1) duplicate prevention
  const selectedKeySet = useMemo(() => {
    const set = new Set<string>();
    for (const c of selectedCities) {
      set.add(c.id);
      set.add(getCityCountryKey(c.city, c.country, c.state));
    }
    return set;
  }, [selectedCities]);

  // Handle Search using Open-Meteo Geocoding API with automatic deduplication
  const performSearch = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(POPULAR_OPENMETEO_CITIES);
      setIsLoading(false);
      setSearchError(null);
      return;
    }

    setIsLoading(true);
    setSearchError(null);

    try {
      const data = await searchOpenMeteoCities(trimmed, 30);
      setResults(data);
      if (data.length === 0) {
        setSearchError(`No cities found matching "${trimmed}".`);
      }
    } catch {
      setSearchError("Error searching Open-Meteo geocoding service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Debounced search on input change
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      window.clearTimeout(debounceTimeoutRef.current);
    }

    if (!searchQuery.trim()) {
      setResults(POPULAR_OPENMETEO_CITIES);
      setIsLoading(false);
      setSearchError(null);
      return;
    }

    debounceTimeoutRef.current = window.setTimeout(() => {
      performSearch(searchQuery);
    }, 280);

    return () => {
      if (debounceTimeoutRef.current) {
        window.clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  if (!isOpen) return null;

  // Format short preview time for list items
  const formatPreviewTime = (timezone: string) => {
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hourCycle: is24Hour ? "h23" : "h12",
        hour: "2-digit",
        minute: "2-digit",
      }).format(currentDate);
    } catch {
      return "";
    }
  };

  const handleToggleCity = (city: WorldCity, isSelected: boolean) => {
    if (isSelected) {
      // Find the ID in selectedCities that matches
      const target = selectedCities.find(
        (c) =>
          c.id === city.id ||
          getCityCountryKey(c.city, c.country, c.state) === getCityCountryKey(city.city, city.country, city.state)
      );
      if (target) {
        onRemoveCity(target.id);
      } else {
        onRemoveCity(city.id);
      }
    } else {
      onAddCity(city);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-city-title"
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#09090b] border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-sky-500" />
            <h2 id="add-city-title" className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
              Select Countries & Cities
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-200 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-black space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search world cities (e.g. London, Tokyo, New York, Dubai, Paris)..."
              autoFocus
              className="w-full pl-10 pr-20 py-2.5 text-sm bg-white dark:bg-[#09090b] border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 dark:focus:ring-sky-400/20 text-slate-900 dark:text-zinc-100 placeholder-slate-400"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {isLoading && <Loader2 className="w-4 h-4 text-sky-500 animate-spin" />}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-1.5 flex-wrap text-xs text-slate-500 dark:text-zinc-400 px-1">
            <span>Open-Meteo Geocoding API · Showing Country & City</span>
            <span>
              {searchQuery ? `Results for "${searchQuery}"` : "Popular world cities"}
            </span>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/80 p-2 sm:p-4">
          {searchError ? (
            <div className="py-12 text-center text-slate-400 dark:text-zinc-500">
              <p className="text-sm">{searchError}</p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 text-xs text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Show popular cities
              </button>
            </div>
          ) : results.length === 0 && !isLoading ? (
            <div className="py-12 text-center text-slate-400 dark:text-zinc-500">
              <p className="text-sm">No cities found matching &ldquo;{searchQuery}&rdquo;</p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 text-xs text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Reset search
              </button>
            </div>
          ) : (
            results.map((city) => {
              const cityKey = getCityCountryKey(city.city, city.country, city.state);
              const isSelected = selectedKeySet.has(city.id) || selectedKeySet.has(cityKey);
              const previewTime = formatPreviewTime(city.timezone);

              return (
                <div
                  key={city.id}
                  className="flex items-start sm:items-center justify-between gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-900/60 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <CircularFlag
                      countryCode={city.countryCode}
                      country={city.country}
                      fallbackEmoji={city.flag}
                      size="md"
                      className="mt-0.5"
                    />
                    {/* ONLY State/City and Country names displayed */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-slate-900 dark:text-zinc-100 break-words leading-snug">
                          {city.city}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 break-words mt-0.5 leading-relaxed">
                        <span className="font-medium text-slate-700 dark:text-zinc-300">
                          {city.state ? `${city.state}, ` : ""}{city.country}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-slate-400 dark:text-zinc-500 break-all">
                          {city.timezone}
                        </span>
                      </p>
                      <div className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-zinc-300 sm:hidden mt-1">
                        {previewTime}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-zinc-300 hidden sm:inline">
                      {previewTime}
                    </span>

                    {isSelected ? (
                      <button
                        type="button"
                        onClick={() => handleToggleCity(city, true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 dark:hover:border-rose-800 transition-colors cursor-pointer group"
                      >
                        <Check className="w-3.5 h-3.5 group-hover:hidden" />
                        <X className="w-3.5 h-3.5 hidden group-hover:inline" />
                        <span className="group-hover:hidden">Added</span>
                        <span className="hidden group-hover:inline">Remove</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleCity(city, false)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-sky-50 hover:text-sky-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 rounded-lg border border-slate-200 dark:border-zinc-700 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 bg-slate-50/50 dark:bg-black">
          <span>
            {selectedCities.length} {selectedCities.length === 1 ? "city" : "cities"} selected
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-medium text-white bg-slate-900 dark:bg-white dark:text-zinc-950 rounded-lg hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
