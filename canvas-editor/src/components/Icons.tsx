import type { ReactNode } from 'react';
import type { ControlType } from '../model/types';

interface IconProps {
  size?: number;
}

function Svg({ size = 16, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Icon for each form control type. */
export function ControlIcon({ type, size = 16 }: IconProps & { type: ControlType }) {
  switch (type) {
    case 'text':
      return (
        <Svg size={size}>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M7 10v4" />
        </Svg>
      );
    case 'textarea':
      return (
        <Svg size={size}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9h10M7 13h10M7 17h6" />
        </Svg>
      );
    case 'number':
      return (
        <Svg size={size}>
          <path d="M9 4 7 20M17 4l-2 16M4 9h16M4 15h16" />
        </Svg>
      );
    case 'select':
      return (
        <Svg size={size}>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="m13 10.5 2.5 2.5 2.5-2.5" />
        </Svg>
      );
    case 'radio':
      return (
        <Svg size={size}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
        </Svg>
      );
    case 'checkbox':
      return (
        <Svg size={size}>
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="m8 12 3 3 5-6" />
        </Svg>
      );
  }
}

export function GripIcon({ size = 14 }: IconProps) {
  return (
    <Svg size={size}>
      <circle cx="9" cy="6" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="6" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="18" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="18" r="1.1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function CopyIcon({ size = 14 }: IconProps) {
  return (
    <Svg size={size}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Svg>
  );
}

export function TrashIcon({ size = 14 }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </Svg>
  );
}

export function ChevronIcon({ size = 14 }: IconProps) {
  return (
    <Svg size={size}>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  );
}

export function DownloadIcon({ size = 14 }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
    </Svg>
  );
}

export function ResetIcon({ size = 14 }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </Svg>
  );
}

export function LogoIcon({ size = 22 }: IconProps) {
  return (
    <Svg size={size}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 9h8M8 13h5" />
      <circle cx="16.5" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function EmptyIcon({ size = 34 }: IconProps) {
  return (
    <Svg size={size}>
      <rect x="4" y="4" width="16" height="16" rx="3" strokeDasharray="4 3" />
      <path d="M12 9v6M9 12h6" />
    </Svg>
  );
}