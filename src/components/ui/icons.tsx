import type { SVGProps } from 'react';

/** Minimal inline icon set (stroke = currentColor) for the call controls. */

type IconProps = SVGProps<SVGSVGElement>;

const base: IconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  width: 20,
  height: 20,
};

export function MicIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
  );
}

export function MicOffIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <line x1="2" y1="2" x2="22" y2="22" />
      <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V5a3 3 0 0 0-5.94-.6" />
      <path d="M19 10v2a7 7 0 0 1-.11 1.24M5 10v2a7 7 0 0 0 12 5" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
  );
}

export function VideoIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m22 8-6 4 6 4V8Z" />
      <rect x="2" y="6" width="14" height="12" rx="2" ry="2" />
    </svg>
  );
}

export function VideoOffIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <line x1="2" y1="2" x2="22" y2="22" />
      <path d="M10.66 6H14a2 2 0 0 1 2 2v2.34l1 1L22 8v8" />
      <path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" />
    </svg>
  );
}

export function PhoneOffIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67" />
      <path d="M5.09 5.09A19.79 19.79 0 0 1 4 2.18 2 2 0 0 1 6 0h3a2 2 0 0 1 2 1.72c.13.97.37 1.92.7 2.81" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );
}

export function VideoCallIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m22 8-6 4 6 4V8Z" />
      <rect x="2" y="6" width="14" height="12" rx="3" ry="3" />
    </svg>
  );
}

export function FilmIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="2.5" y="3.5" width="19" height="17" rx="2.5" />
      <line x1="7" y1="3.5" x2="7" y2="20.5" />
      <line x1="17" y1="3.5" x2="17" y2="20.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" />
      <line x1="2.5" y1="7.75" x2="7" y2="7.75" />
      <line x1="2.5" y1="16.25" x2="7" y2="16.25" />
      <line x1="17" y1="7.75" x2="21.5" y2="7.75" />
      <line x1="17" y1="16.25" x2="21.5" y2="16.25" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/** Solid heart (fill = currentColor). Color/opacity via the parent's text. */
export function HeartIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      width={20}
      height={20}
      {...props}
    >
      <path d="M12 21s-7.5-4.6-10-9.3C.6 8.9 2 5.5 5.1 5.5c1.9 0 3.2 1.1 3.9 2.3.7-1.2 2-2.3 3.9-2.3 3.1 0 4.5 3.4 3.1 6.2C19.5 16.4 12 21 12 21Z" />
    </svg>
  );
}
