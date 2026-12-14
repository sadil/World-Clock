/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import * as Flags1x1 from 'country-flag-icons/react/1x1';
import { Globe } from 'lucide-react';

export type CircularFlagSize = 'xs' | 'sm' | 'md' | 'lg';

interface CircularFlagProps {
  countryCode?: string;
  country?: string;
  fallbackEmoji?: string;
  size?: CircularFlagSize;
  className?: string;
}

const flagMap = Flags1x1 as unknown as Record<
  string,
  React.ComponentType<React.SVGAttributes<SVGElement>> | undefined
>;

const SIZE_CLASSES: Record<CircularFlagSize, string> = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-7 h-7 text-sm',
  md: 'w-9 h-9 text-base',
  lg: 'w-10 h-10 text-lg',
};

export const CircularFlag: React.FC<CircularFlagProps> = ({
  countryCode,
  country,
  fallbackEmoji,
  size = 'md',
  className = '',
}) => {
  const normalizedCode = (countryCode || '').trim().toUpperCase().replace(/-/g, '_');
  const FlagSvg = normalizedCode ? flagMap[normalizedCode] : undefined;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center bg-slate-100 dark:bg-zinc-900 shadow-xs select-none ${sizeClass} ${className}`}
      role="img"
      aria-label={country ? `${country} flag` : 'Region flag'}
      title={country || undefined}
    >
      {FlagSvg ? (
        <FlagSvg className="w-full h-full block object-cover" aria-hidden="true" />
      ) : fallbackEmoji && fallbackEmoji !== '🌐' ? (
        <span className="leading-none" aria-hidden="true">
          {fallbackEmoji}
        </span>
      ) : (
        <Globe className="w-4 h-4 text-slate-400 dark:text-zinc-500" aria-hidden="true" />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-black/10 dark:ring-white/15"
      />
    </div>
  );
};
