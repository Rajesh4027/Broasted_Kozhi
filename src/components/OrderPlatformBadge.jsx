import { Store } from 'lucide-react';
import {
  getPlatformConfig,
  normalizeOrderPlatform,
} from '../utils/orderPlatformUtils';

export function PlatformLogo({ platform, size = 20, className = '' }) {
  const normalized = normalizeOrderPlatform(platform);

  if (normalized === 'Swiggy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bk-swiggy-grad" x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9633" />
            <stop offset="100%" stopColor="#FC8019" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="33" height="33" rx="9.5" fill="url(#bk-swiggy-grad)" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path
          d="M18 7.2C13.3 7.2 9.8 10.6 9.8 15.1C9.8 20.5 16.5 27.6 17.5 28.6C17.8 28.9 18.2 28.9 18.5 28.6C19.5 27.6 26.2 20.5 26.2 15.1C26.2 10.6 22.7 7.2 18 7.2Z"
          fill="#FFFFFF"
        />
        <path
          d="M19.8 12.1C17.8 11.4 15.3 12.3 15.1 14C14.9 15.3 16.3 15.9 17.8 16.3C19.7 16.8 21.1 17.6 20.8 19.5C20.4 21.5 18 22.3 15.6 21.6"
          stroke="#FC8019"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (normalized === 'Zomato') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bk-zomato-grad" x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F04855" />
            <stop offset="100%" stopColor="#D92332" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="33" height="33" rx="9.5" fill="url(#bk-zomato-grad)" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
        <path
          d="M11.2 11.5H24.6C25.2 11.5 25.5 12.2 25.1 12.7L14.2 24H24.6"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24.8" cy="24" r="1.9" fill="#FFE082" />
      </svg>
    );
  }

  if (normalized === 'Azu Mart') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bk-azu-grad" x1="3" y1="2" x2="33" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="33" height="33" rx="9.5" fill="url(#bk-azu-grad)" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path
          d="M10.5 14.5H25.5L24.2 25.2C24.1 26.2 23.2 27 22.2 27H13.8C12.8 27 11.9 26.2 11.8 25.2L10.5 14.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M14.3 14.5V12.2C14.3 10.2 15.9 8.6 18 8.6C20.1 8.6 21.7 10.2 21.7 12.2V14.5"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M15.4 23.4L18 17.6L20.6 23.4M16.2 21.8H19.8"
          stroke="#0284C7"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (normalized === 'Zaaros') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bk-zaaros-grad" x1="3" y1="2" x2="33" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="33" height="33" rx="9.5" fill="url(#bk-zaaros-grad)" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path
          d="M11.6 11.2H24.4L16.5 18H23.8L13.5 26.2L17.4 19.3H11.6L11.6 11.2Z"
          fill="#FFFFFF"
        />
        <circle cx="25.2" cy="11.4" r="1.8" fill="#FDE047" />
      </svg>
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center rounded-lg bg-[#fff8ec] border border-bk-gold/45 text-bk-charcoal shrink-0 ${className}`}
    >
      <Store size={Math.max(11, Math.round(size * 0.56))} />
    </span>
  );
}

export function PlatformBadge({ platform, size = 'sm', showDirect = true }) {
  const normalized = normalizeOrderPlatform(platform);
  const cfg = getPlatformConfig(normalized);

  if (!cfg && !showDirect) return null;

  const iconSize = size === 'md' ? 18 : 16;

  if (!cfg) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-[#fffaf2] text-bk-charcoal/75 border border-bk-gold/35 px-2 py-0.5 rounded-full whitespace-nowrap">
        <PlatformLogo platform="Direct" size={iconSize} />
        <span>Direct</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold border px-2 py-0.5 rounded-full whitespace-nowrap transition-transform duration-200 hover:scale-[1.03] ${cfg.pillClass}`}
    >
      <PlatformLogo platform={cfg.id} size={iconSize} />
      <span>{cfg.label}</span>
    </span>
  );
}
