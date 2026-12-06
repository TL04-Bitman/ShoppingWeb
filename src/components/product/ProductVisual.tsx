import { useId } from 'react';
import type { CategoryIconName } from '@/types';

interface ProductVisualProps {
  category: CategoryIconName;
  palette: [string, string, string];
  name: string;
  variant?: 0 | 1 | 2 | 3;
  className?: string;
}

const variantTransforms = [
  'translate(0 0)',
  'translate(-18 -12) scale(1.12)',
  'rotate(-5 200 200) translate(8 6)',
  'translate(12 16) scale(0.93)',
];

function shapeFor(category: CategoryIconName, accent: string) {
  switch (category) {
    case 'home':
      return (
        <g>
          <rect x="86" y="206" width="228" height="112" rx="30" fill="#fff" opacity=".92" />
          <rect x="86" y="184" width="228" height="60" rx="26" fill="#fff" opacity=".62" />
          <rect x="112" y="200" width="74" height="30" rx="15" fill={accent} opacity=".32" />
          <rect x="198" y="200" width="74" height="30" rx="15" fill={accent} opacity=".18" />
          <path d="M86 252h228" stroke={accent} opacity=".22" strokeWidth="3" />
          <circle cx="300" cy="132" r="24" fill={accent} opacity=".16" />
          <path d="M300 110v44M278 132h44" stroke={accent} strokeWidth="4" opacity=".45" />
        </g>
      );
    case 'digital':
      return (
        <g>
          <rect x="142" y="98" width="116" height="196" rx="30" fill="#fff" opacity=".92" />
          <rect x="158" y="116" width="84" height="122" rx="16" fill={accent} opacity=".16" />
          <path d="M206 140l-24 42h20l-8 30 32-46h-20z" fill={accent} opacity=".8" />
          <path d="M160 272h80" stroke={accent} opacity=".3" strokeWidth="6" strokeLinecap="round" />
          <path d="M258 180c30 0 34 28 34 58" stroke={accent} opacity=".25" strokeWidth="6" fill="none" />
        </g>
      );
    case 'beauty':
      return (
        <g>
          <rect x="156" y="146" width="88" height="164" rx="28" fill="#fff" opacity=".92" />
          <rect x="178" y="108" width="44" height="40" rx="10" fill={accent} opacity=".72" />
          <rect x="170" y="206" width="60" height="62" rx="8" fill={accent} opacity=".14" />
          <path d="M200 222c6 8 10 13 10 18a10 10 0 0 1-20 0c0-5 4-10 10-18z" fill={accent} opacity=".55" />
          <path d="M284 112l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill={accent} opacity=".25" />
        </g>
      );
    case 'food':
      return (
        <g>
          <path d="M128 148h144l-14 146a22 22 0 0 1-22 20h-72a22 22 0 0 1-22-20z" fill="#fff" opacity=".92" />
          <rect x="116" y="124" width="168" height="28" rx="12" fill={accent} opacity=".68" />
          <path d="M172 102c-8-10 8-14 0-26M202 102c-8-10 8-14 0-26M232 102c-8-10 8-14 0-26" stroke={accent} opacity=".4" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="200" cy="244" r="30" fill={accent} opacity=".12" />
          <path d="M188 240c8-12 16 12 24 0" stroke={accent} opacity=".5" strokeWidth="4" fill="none" />
        </g>
      );
    case 'fashion':
      return (
        <g>
          <path d="M150 148l-52 30 26 50 26-12v104h100V216l26 12 26-50-52-30a30 30 0 0 1-50 0z" fill="#fff" opacity=".92" />
          <path d="M176 152a24 24 0 0 0 48 0" stroke={accent} opacity=".35" strokeWidth="4" fill="none" />
          <path d="M186 268h28" stroke={accent} opacity=".3" strokeWidth="4" strokeLinecap="round" />
          <circle cx="300" cy="140" r="30" fill={accent} opacity=".16" />
        </g>
      );
    case 'baby':
      return (
        <g>
          <rect x="104" y="212" width="84" height="84" rx="18" fill="#fff" opacity=".92" />
          <rect x="196" y="212" width="84" height="84" rx="18" fill={accent} opacity=".42" />
          <rect x="150" y="126" width="84" height="84" rx="18" fill="#fff" opacity=".72" />
          <circle cx="192" cy="168" r="10" fill={accent} opacity=".45" />
          <path d="M238 156l5 12 13 2-9 9 2 13-11-6-11 6 2-13-9-9 13-2z" fill={accent} opacity=".35" />
        </g>
      );
    case 'sports':
      return (
        <g>
          <rect x="92" y="184" width="216" height="32" rx="16" fill="#fff" opacity=".9" />
          <rect x="84" y="146" width="34" height="108" rx="14" fill={accent} opacity=".72" />
          <rect x="282" y="146" width="34" height="108" rx="14" fill={accent} opacity=".72" />
          <rect x="126" y="164" width="22" height="72" rx="10" fill={accent} opacity=".35" />
          <rect x="252" y="164" width="22" height="72" rx="10" fill={accent} opacity=".35" />
          <path d="M110 120l10 10M290 120l-10 10" stroke={accent} opacity=".3" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'stationery':
      return (
        <g>
          <rect x="116" y="96" width="168" height="208" rx="18" fill="#fff" opacity=".92" />
          <rect x="116" y="96" width="28" height="208" rx="14" fill={accent} opacity=".28" />
          <path d="M170 150h76M170 180h76M170 210h52" stroke={accent} opacity=".3" strokeWidth="5" strokeLinecap="round" />
          <g transform="rotate(18 270 250)">
            <rect x="262" y="170" width="16" height="130" rx="8" fill={accent} opacity=".65" />
            <path d="M262 300h16l-8 22z" fill={accent} opacity=".85" />
          </g>
        </g>
      );
    default:
      return null;
  }
}

export function ProductVisual({ category, palette, name, variant = 0, className }: ProductVisualProps) {
  const rawId = useId();
  const gradientId = `pv-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      role="img"
      aria-label={name}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette[0]} />
          <stop offset="100%" stopColor={palette[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#${gradientId})`} />
      <circle cx="332" cy="66" r="86" fill="#fff" opacity=".28" />
      <circle cx="66" cy="330" r="58" fill={palette[2]} opacity=".08" />
      <circle cx="318" cy="326" r="6" fill={palette[2]} opacity=".25" />
      <circle cx="352" cy="304" r="3" fill={palette[2]} opacity=".25" />
      <path d="M50 92c26-18 52-18 78 0" stroke={palette[2]} strokeWidth="2" opacity=".18" fill="none" />
      <g transform={variantTransforms[variant] ?? variantTransforms[0]}>
        {shapeFor(category, palette[2])}
      </g>
    </svg>
  );
}
