/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DEFAULT_INITIAL_CITIES } from "../data/cities";
import { ClockSettings, WorldCity } from "../types/clock";

const STORAGE_KEYS = {
  CITIES: "meridian_world_clock_cities_v2",
  SETTINGS: "meridian_world_clock_settings_v1",
};

export const DEFAULT_SETTINGS: ClockSettings = {
  is24Hour: false,
  showSeconds: true,
  dateFormat: "EEE, MMM d, yyyy",
  fontSizeScale: "default",
  componentSize: "comfortable",
  clockStyle: "digital",
  layoutView: "grid",
  showRelativeOffset: true,
  showDayNightIndicator: true,
  showWorkingHours: true,
  showUtcOffset: true,
  isCompactMode: false,
  isDarkMode: false,
};

/**
 * Deduplicates list of cities by City, State and Country
 */
export function deduplicateCities(cities: WorldCity[]): WorldCity[] {
  const seen = new Set<string>();
  return cities.filter((c) => {
    const cityKey = (c.city || "").trim().toLowerCase();
    const stateKey = (c.state || "").trim().toLowerCase();
    const countryKey = (c.country || "").trim().toLowerCase();
    const key = `${cityKey}|${stateKey}|${countryKey}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * Load cached cities from localStorage with automatic duplicate filtering
 */
export function loadCachedCities(): WorldCity[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CITIES);
    if (!raw) return DEFAULT_INITIAL_CITIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const deduped = deduplicateCities(parsed);
      return deduped.length > 0 ? deduped : DEFAULT_INITIAL_CITIES;
    }
    return DEFAULT_INITIAL_CITIES;
  } catch (err) {
    console.warn("Failed to load cities from localStorage, using defaults", err);
    return DEFAULT_INITIAL_CITIES;
  }
}

/**
 * Save cities to localStorage with automatic deduplication
 */
export function saveCachedCities(cities: WorldCity[]): void {
  try {
    const cleanList = deduplicateCities(cities);
    localStorage.setItem(STORAGE_KEYS.CITIES, JSON.stringify(cleanList));
  } catch (err) {
    console.error("Failed to save cities to localStorage", err);
  }
}

/**
 * Load cached settings from localStorage
 */
export function loadCachedSettings(): ClockSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      const prefersDark =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      return {
        ...DEFAULT_SETTINGS,
        isDarkMode: prefersDark,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch (err) {
    console.warn("Failed to load settings from localStorage, using defaults", err);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save settings to localStorage
 */
export function saveCachedSettings(settings: ClockSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error("Failed to save settings to localStorage", err);
  }
}
