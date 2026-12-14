/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorldCity } from "../types/clock";

export interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country_code?: string;
  timezone?: string;
  population?: number;
  country?: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
  feature_code?: string;
}

export interface OpenMeteoGeocodingResponse {
  results?: OpenMeteoGeocodingResult[];
  generationtime_ms?: number;
}

/**
 * Converts a 2-letter ISO country code into a flag emoji
 */
export function getFlagEmoji(countryCode?: string): string {
  if (!countryCode || countryCode.length !== 2) return "🌐";
  try {
    const codePoints = countryCode
      .toUpperCase()
      .split("")
      .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  } catch {
    return "🌐";
  }
}

/**
 * Normalizes city, state, and country for exact duplicate detection
 */
export function getCityCountryKey(city: string, country: string, state?: string): string {
  const c = city.trim().toLowerCase();
  const co = country.trim().toLowerCase();
  const s = (state || "").trim().toLowerCase();
  return `${c}|${s}|${co}`;
}

/**
 * Words indicating a specific facility, infrastructure, or non-city landmark.
 */
const SPECIFIC_LOCATION_REGEX = /\b(wildlife|landing|state park|national park|park|reserve|forest|refuge|lake|reservoir|dam|harbor|harbour|dock|pier|wharf|airport|airfield|heliport|station|terminal|camp|campsite|trail|golf|resort|cemetery|memorial|monument|mall|center|centre|complex|speedway|racetrack|stadium|arena|school|university|college|hospital|clinic|prison|penitentiary|fort|barracks|lookout|overlook|tower|bridge|beach|point|cape|cove|bay|inlet|creek|river|canal|island|cay|reef|shoal|mountain|mount|peak|ridge|hill|valley|canyon|gorge|quarry|mine)\b/i;

/**
 * Clean administrative qualifiers from names (e.g., "County", "City of")
 */
function cleanAdminName(name?: string): string {
  if (!name) return "";
  let cleaned = name.trim();
  cleaned = cleaned.replace(/^(City of|Town of|Village of|Borough of|Municipality of|Township of)\s+/i, "");
  cleaned = cleaned.replace(/\s+(County|Parish|Borough|Township|Department|Urban District|Municipality)$/i, "");
  return cleaned.trim();
}

/**
 * Determines whether a name represents a specific location/facility rather than a city/state/country.
 */
function isSpecificFacilityOrLandmark(name: string, featureCode?: string): boolean {
  if (featureCode) {
    const nonSettlementCodes = [
      "PRK", "RES", "LND", "AIRP", "AIRF", "HSP", "SCH", "UNIV", 
      "MT", "PK", "HLL", "VAL", "BAY", "LK", "RSV", "ISL", "DAM", 
      "CAPE", "CHN", "STM", "WTR", "CPLX", "BLDG"
    ];
    if (nonSettlementCodes.includes(featureCode.toUpperCase())) {
      return true;
    }
  }
  return SPECIFIC_LOCATION_REGEX.test(name);
}

/**
 * Resolves the primary city/place name and state name.
 * If the user searched a state or the raw result is a facility/park,
 * this extracts the clean State or City name so only state/city/country is ever shown.
 */
export function resolveLocationNames(
  item: OpenMeteoGeocodingResult,
  query?: string
): { city: string; state?: string } {
  const rawName = (item.name || "").trim();
  const rawAdmin1 = (item.admin1 || "").trim();
  const cleanAdmin2 = cleanAdminName(item.admin2);
  const cleanAdmin3 = cleanAdminName(item.admin3);
  const queryLower = (query || "").trim().toLowerCase();

  // If the user search query matches the state (e.g. "North Carolina", "Texas", "Bavaria")
  if (rawAdmin1 && queryLower && rawAdmin1.toLowerCase() === queryLower) {
    return { city: rawAdmin1, state: undefined };
  }

  // If this item is a specific facility, wildlife landing, park, etc.
  if (isSpecificFacilityOrLandmark(rawName, item.feature_code)) {
    // If the state name is in rawName, the state is the primary place
    if (rawAdmin1 && rawName.toLowerCase().includes(rawAdmin1.toLowerCase())) {
      return { city: rawAdmin1, state: undefined };
    }
    // If a town or county is available in admin3/admin2, use it
    if (cleanAdmin3 && !isSpecificFacilityOrLandmark(cleanAdmin3)) {
      return { city: cleanAdmin3, state: rawAdmin1 || undefined };
    }
    if (cleanAdmin2 && !isSpecificFacilityOrLandmark(cleanAdmin2)) {
      return { city: cleanAdmin2, state: rawAdmin1 || undefined };
    }
    // Fall back to state
    if (rawAdmin1) {
      return { city: rawAdmin1, state: undefined };
    }
  }

  // Clean regular settlement name
  const cleanedCity = cleanAdminName(rawName) || rawName;
  const state = rawAdmin1 && rawAdmin1.toLowerCase() !== cleanedCity.toLowerCase() ? rawAdmin1 : undefined;

  return { city: cleanedCity, state };
}

/**
 * Searches cities using Open-Meteo Geocoding API.
 * Automatically filters out specific location details to only show state/city/country
 * and automatically consolidates duplicates.
 */
export async function searchOpenMeteoCities(
  query: string,
  count = 35
): Promise<WorldCity[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 1) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=${count}&language=en&format=json`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Geocoding HTTP error: ${res.status}`);
    }

    const data: OpenMeteoGeocodingResponse = await res.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    // Automatically deduplicate by (City, State, Country)
    const seenLocations = new Set<string>();
    const deduplicated: WorldCity[] = [];

    for (const item of data.results) {
      const country = (item.country || "Unknown").trim();
      const { city, state } = resolveLocationNames(item, trimmed);

      if (!city) continue;

      const key = getCityCountryKey(city, country, state);
      if (seenLocations.has(key)) {
        // Skip duplicate city in the same state and country
        continue;
      }
      seenLocations.add(key);

      const countryCode = item.country_code ? item.country_code.toUpperCase() : "";
      const flag = getFlagEmoji(countryCode);
      const timezone = item.timezone || "UTC";
      const id = item.id
        ? `om-${item.id}`
        : `om-${city.toLowerCase().replace(/\s+/g, "-")}-${(state || "").toLowerCase().replace(/\s+/g, "-")}-${countryCode.toLowerCase()}`;

      deduplicated.push({
        id,
        city,
        state,
        country,
        countryCode,
        flag,
        timezone,
      });
    }

    return deduplicated;
  } catch (err) {
    console.error("Error querying Open-Meteo geocoding API:", err);
    throw err;
  }
}
