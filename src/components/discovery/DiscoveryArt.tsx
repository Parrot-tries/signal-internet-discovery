import type { CSSProperties } from 'react';
import { categoryMap, classificationMap } from '../../data/taxonomy';
import { displayHost, padIndex } from '../../lib/format';
import type { Discovery } from '../../types';

interface DiscoveryArtProps {
  discovery: Discovery;
  /** Stable position in the archive, shown as N° 01, N° 02, etc. */
  index: number;
  variant?: 'card' | 'detail';
  className?: string;
}

const ACCENT_BY_CLASSIFICATION = (seed: number) => [292, 286, 298][seed % 3];
const CENTER_Y = (seed: number) => [106, 118, 98][seed % 3];

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/**
 * Generative editorial artwork for each discovery.
 * Built from the entry ID, so it never 404s, needs no network request and stays
 * identical across cards, detail pages and reloads. Decorative only.
 */
export function DiscoveryArt({ discovery, index, variant = 'card', className = '' }: DiscoveryArtProps) {
  const seed = hashString(discovery.id);
  const accent = classificationMap[discovery.classification].color;
  const classificationLabel = classificationMap[discovery.classification].label;
  const categoryLabel = categoryMap[discovery.category]?.label ?? discovery.category;

  const variantIndex = seed % 3;
  const cx = ACCENT_BY_CLASSIFICATION(seed);
  const cy = CENTER_Y(seed);
  const baseRadius = 32 + (seed % 9);
  const radii = [baseRadius, baseRadius + 36, baseRadius + 72, baseRadius + 108];
  const angle = ((seed % 360) * Math.PI) / 180;
  const dotX = cx + radii[1] * Math.cos(angle);
  const dotY = cy + radii[1] * Math.sin(angle);
  const secondAngle = angle + 2.15;
  const secondX = cx + radii[2] * Math.cos(secondAngle);
  const secondY = cy + radii[2] * Math.sin(secondAngle);

  const initial = (discovery.title.match(/[a-z0-9]/i)?.[0] ?? 'S').toUpperCase();
  const host = displayHost(discovery.url);

  return (
    <div
      className={`discovery-art discovery-art--${variant} ${className}`}
      style={{ '--accent': accent } as CSSProperties}
      aria-hidden="true"
    >
      <svg className="art-svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" focusable="false">
        <rect width="400" height="250" fill="#0b0d0b" />

        {/* Hairline survey grid */}
        <g stroke="#f1efe6" strokeOpacity="0.055" strokeWidth="1">
          {[50, 100, 150, 200, 250, 300, 350].map((x) => (
            <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="250" />
          ))}
          {[50, 100, 150, 200].map((y) => (
            <line key={`h-${y}`} x1="0" y1={y} x2="400" y2={y} />
          ))}
        </g>

        {/* Soft colour field behind the signal rings */}
        <circle cx={cx} cy={cy} r="148" fill={accent} opacity="0.06" />

        {variantIndex === 2 && (
          <g stroke={accent} strokeWidth="1" opacity="0.35">
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={30 + i * 11} y1="30" x2={6 + i * 11} y2="92" />
            ))}
          </g>
        )}

        {/* Signal rings */}
        <g fill="none" stroke={accent}>
          {radii.map((radius, i) => (
            <circle
              key={radius}
              cx={cx}
              cy={cy}
              r={radius}
              strokeWidth={i === 0 ? 1.6 : 1}
              opacity={[0.95, 0.58, 0.34, 0.2][i]}
            />
          ))}

          {variantIndex === 0 && (
            <circle cx={cx} cy={cy} r={radii[3] + 16} strokeDasharray="2 7" opacity="0.5" />
          )}

          {variantIndex === 1 && (
            <>
              <circle cx={cx} cy={cy} r={radii[1]} fill={accent} fillOpacity="0.13" stroke="none" />
              <path
                d={`M ${cx - radii[3]} ${cy} A ${radii[3]} ${radii[3]} 0 0 1 ${cx} ${cy - radii[3]}`}
                strokeWidth="3"
                opacity="0.8"
              />
            </>
          )}

          {variantIndex === 2 && (
            <>
              <circle cx={cx} cy={cy} r={radii[3] + 12} strokeDasharray="48 18" opacity="0.42" />
              <circle cx={cx} cy={cy} r={radii[0]} fill={accent} fillOpacity="0.18" stroke="none" />
            </>
          )}
        </g>

        {/* Crosshair */}
        <g stroke="#f1efe6" strokeOpacity="0.16" strokeWidth="1">
          <line x1={cx} y1={cy - radii[3] - 20} x2={cx} y2={cy + radii[3] + 20} />
          <line x1={cx - radii[3] - 20} y1={cy} x2={cx + radii[3] + 20} y2={cy} />
        </g>

        {/* Orbiting markers */}
        <circle cx={dotX} cy={dotY} r="5.5" fill={accent} />
        <circle cx={dotX} cy={dotY} r="10" fill="none" stroke={accent} strokeOpacity="0.45" />
        <circle cx={secondX} cy={secondY} r="2.6" fill="#f1efe6" fillOpacity="0.85" />

        {/* Corner ticks */}
        <g stroke="#f1efe6" strokeOpacity="0.3" strokeWidth="1">
          <path d="M16 28V16H28" fill="none" />
          <path d="M372 16H384V28" fill="none" />
        </g>
      </svg>

      <span className="art-letter">{initial}</span>

      <span className="art-label art-top-left art-label--accent">N° {padIndex(index)}</span>
      {/* Cards reserve the top-right corner for the save button; the badge below already names the classification. */}
      {variant === 'detail' && <span className="art-label art-top-right">{classificationLabel}</span>}
      <span className="art-label art-bottom-right">
        {variant === 'detail' && <span className="art-category">{categoryLabel} — </span>}
        {host}
      </span>
    </div>
  );
}
