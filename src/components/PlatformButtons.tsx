import { ArrowUpRight } from 'lucide-react';
import { PLATFORM_BUTTONS } from '../config/brand';
import type { PlatformId } from '../config/brand';

function PlatformIcon({ id }: { id: PlatformId }) {
  if (id === 'gemspace') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
        <polygon
          points="7,4 17,4 21,9.5 12,20.5 3,9.5"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M3 9.5H21M7 4L9 9.5L12 20.5M17 4L15 9.5L12 20.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === 'telegram') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M20.6 4.7L17.9 18.4C17.7 19.3 17.1 19.6 16.3 19.1L12.1 16L10 18C9.8 18.2 9.6 18.4 9.2 18.4L9.5 14.1L17.3 7.1C17.6 6.8 17.2 6.6 16.8 6.9L7.1 13L3 11.7C2.1 11.4 2.1 10.8 3.2 10.4L19.4 4.1C20.1 3.8 20.8 4.2 20.6 4.7Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 3.2C7.1 3.2 3.2 7.1 3.2 12C3.2 13.7 3.7 15.2 4.5 16.6L3.2 20.8L7.6 19.6C8.9 20.3 10.4 20.8 12 20.8C16.9 20.8 20.8 16.9 20.8 12C20.8 7.1 16.9 3.2 12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 8.5C9.2 8 9 8 8.7 8H8.1C7.9 8 7.5 8.1 7.2 8.4C6.9 8.7 6.2 9.4 6.2 10.8C6.2 12.2 7.2 13.5 7.4 13.7C7.5 13.9 9.4 16.9 12.3 18C14.7 18.9 15.2 18.7 15.7 18.7C16.2 18.6 17.4 18 17.7 17.3C17.9 16.6 17.9 16 17.8 15.9C17.7 15.7 17.5 15.7 17.2 15.5C16.9 15.3 15.4 14.6 15.1 14.5C14.8 14.4 14.6 14.3 14.4 14.6C14.2 14.9 13.7 15.6 13.5 15.8C13.3 16 13.2 16 12.9 15.9C12.6 15.7 11.7 15.4 10.6 14.4C9.7 13.6 9.1 12.7 8.9 12.4C8.8 12.1 8.9 11.9 9.1 11.8C9.2 11.6 9.4 11.4 9.5 11.2C9.7 11 9.8 10.9 9.9 10.7C10 10.5 9.9 10.3 9.8 10.1C9.8 10 9.5 8.9 9.4 8.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function getButtonTheme(id: PlatformId): {
  textClass: string;
  background: string;
  boxShadow: string;
  ringClass: string;
} {
  if (id === 'gemspace') {
    return {
      textClass: 'text-[#090B10]',
      background:
        'linear-gradient(135deg, #FFF3CE 0%, #F5D793 36%, #E5AD45 78%, #C68B22 100%)',
      boxShadow:
        '0 12px 28px -8px rgba(229, 173, 69, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
      ringClass: 'focus-visible:ring-[#F5D793]',
    };
  }
  if (id === 'telegram') {
    return {
      textClass: 'text-white',
      background:
        'linear-gradient(135deg, #38B9FA 0%, #2AABEE 48%, #1A84C4 100%)',
      boxShadow:
        '0 12px 28px -8px rgba(42, 171, 238, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.32)',
      ringClass: 'focus-visible:ring-[#7AD4FF]',
    };
  }
  return {
    textClass: 'text-white',
    background:
      'linear-gradient(135deg, #2EE070 0%, #25D366 48%, #169C49 100%)',
    boxShadow:
      '0 12px 28px -8px rgba(37, 211, 102, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
    ringClass: 'focus-visible:ring-[#6EE7B7]',
  };
}

interface PlatformButtonsProps {
  layout?: 'stack' | 'grid';
}

export function PlatformButtons({ layout = 'stack' }: PlatformButtonsProps) {
  return (
    <div
      className={
        layout === 'grid'
          ? 'grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 w-full'
          : 'flex flex-col gap-3.5 w-full'
      }
    >
      {PLATFORM_BUTTONS.map((btn) => {
        const theme = getButtonTheme(btn.id);
        return (
          <a
            key={btn.id}
            href={btn.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn-sheen group relative w-full min-h-[54px] px-5 py-3.5 rounded-2xl inline-flex items-center justify-between gap-3 font-bold text-xs sm:text-[13px] tracking-[0.14em] uppercase transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#14171D] ${theme.textClass} ${theme.ringClass}`}
            style={{
              background: theme.background,
              boxShadow: theme.boxShadow,
            }}
          >
            <span className="inline-flex items-center gap-3 min-w-0">
              <PlatformIcon id={btn.id} />
              <span className="truncate">{btn.label}</span>
            </span>
            <ArrowUpRight className="w-4 h-4 shrink-0 opacity-85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        );
      })}
    </div>
  );
}
