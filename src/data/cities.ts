/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorldCity } from "../types/clock";

/**
 * Curated popular cities showing only Country, State and City
 */
export const POPULAR_OPENMETEO_CITIES: WorldCity[] = [
  {
    id: "om-1880252",
    city: "Singapore",
    country: "Singapore",
    countryCode: "SG",
    flag: "🇸🇬",
    timezone: "Asia/Singapore",
  },
  {
    id: "om-2641673",
    city: "Newcastle Upon Tyne",
    state: "England",
    country: "United Kingdom",
    countryCode: "GB",
    flag: "🇬🇧",
    timezone: "Europe/London",
  },
  {
    id: "om-1254163",
    city: "Thiruvananthapuram",
    state: "Kerala",
    country: "India",
    countryCode: "IN",
    flag: "🇮🇳",
    timezone: "Asia/Kolkata",
  },
  {
    id: "om-4460243",
    city: "Charlotte",
    state: "North Carolina",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    timezone: "America/New_York",
  },
  {
    id: "om-6167865",
    city: "Toronto",
    state: "Ontario",
    country: "Canada",
    countryCode: "CA",
    flag: "🇨🇦",
    timezone: "America/Toronto",
  },
  {
    id: "om-2643743",
    city: "London",
    country: "United Kingdom",
    countryCode: "GB",
    flag: "🇬🇧",
    timezone: "Europe/London",
  },
  {
    id: "om-5128581",
    city: "New York",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    timezone: "America/New_York",
  },
  {
    id: "om-1850147",
    city: "Tokyo",
    country: "Japan",
    countryCode: "JP",
    flag: "🇯🇵",
    timezone: "Asia/Tokyo",
  },
  {
    id: "om-2988507",
    city: "Paris",
    country: "France",
    countryCode: "FR",
    flag: "🇫🇷",
    timezone: "Europe/Paris",
  },
  {
    id: "om-292223",
    city: "Dubai",
    country: "United Arab Emirates",
    countryCode: "AE",
    flag: "🇦🇪",
    timezone: "Asia/Dubai",
  },
  {
    id: "om-2147714",
    city: "Sydney",
    country: "Australia",
    countryCode: "AU",
    flag: "🇦🇺",
    timezone: "Australia/Sydney",
  },
];

/**
 * Detects the user local location and timezone, showing only City and Country
 */
export function getDetectedLocalCity(): WorldCity {
  let localTz = "UTC";
  try {
    localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    localTz = "UTC";
  }

  // Check if matched in popular list
  const matched = POPULAR_OPENMETEO_CITIES.find(
    (c) => c.timezone.toLowerCase() === localTz.toLowerCase()
  );

  if (matched) {
    return {
      ...matched,
      id: "local-detected",
      isPinned: true,
    };
  }

  const parts = localTz.split("/");
  const cityName = parts[parts.length - 1].replace(/_/g, " ");

  return {
    id: "local-detected",
    city: cityName,
    country: "Local Device",
    countryCode: "LOC",
    flag: "📍",
    timezone: localTz,
    isPinned: true,
  };
}

/**
 * Default initial list of countries/cities/states:
 * 1. Singapore
 * 2. Newcastle Upon Tyne
 * 3. Thiruvananthapuram
 * 4. Charlotte, North Carolina
 * 5. Toronto
 */
export const DEFAULT_INITIAL_CITIES: WorldCity[] = [
  {
    id: "om-1880252",
    city: "Singapore",
    country: "Singapore",
    countryCode: "SG",
    flag: "🇸🇬",
    timezone: "Asia/Singapore",
  },
  {
    id: "om-2641673",
    city: "Newcastle Upon Tyne",
    state: "England",
    country: "United Kingdom",
    countryCode: "GB",
    flag: "🇬🇧",
    timezone: "Europe/London",
  },
  {
    id: "om-1254163",
    city: "Thiruvananthapuram",
    state: "Kerala",
    country: "India",
    countryCode: "IN",
    flag: "🇮🇳",
    timezone: "Asia/Kolkata",
  },
  {
    id: "om-4460243",
    city: "Charlotte",
    state: "North Carolina",
    country: "United States",
    countryCode: "US",
    flag: "🇺🇸",
    timezone: "America/New_York",
  },
  {
    id: "om-6167865",
    city: "Toronto",
    state: "Ontario",
    country: "Canada",
    countryCode: "CA",
    flag: "🇨🇦",
    timezone: "America/Toronto",
  },
];
