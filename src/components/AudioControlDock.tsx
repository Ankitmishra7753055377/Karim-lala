import { Pause, Play, Upload, Volume2, VolumeX } from 'lucide-react';

interface AudioControlDockProps {
  hasAudio: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  bars: number[];
  onTogglePlayPause: () => void;
  onToggleMute: () => void;
  onOpenMediaStudio: () => void;
}

export function AudioControlDock({
  hasAudio,
  isPlaying,
  isMuted,
  bars,
  onTogglePlayPause,
  onToggleMute,
  onOpenMediaStudio,
}: AudioControlDockProps) {
  const activelyAudible = hasAudio && isPlaying && !isMuted;

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40"
      role="region"
      aria-label="Voice Introduction Controls"
    >
      <div
        className="flex items-center gap-2 sm:gap-2.5 px-2.5 py-2 rounded-2xl border border-[#E5AD45]/30"
        style={{
          background:
            'linear-gradient(155deg, rgba(24, 28, 36, 0.96) 0%, rgba(16, 19, 25, 0.98) 100%)',
          boxShadow:
            '0 18px 40px -8px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(245, 215, 147, 0.2)',
        }}
      >
        {hasAudio ? (
          <>
            <button
              type="button"
              onClick={onTogglePlayPause}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[#090B10] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D793]"
              style={{
                background:
                  'linear-gradient(135deg, #FFF4D4 0%, #F5D793 42%, #E5AD45 100%)',
                boxShadow: '0 6px 16px -4px rgba(229, 173, 69, 0.5)',
              }}
              aria-label={isPlaying ? 'Pause voice introduction' : 'Play voice introduction'}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current translate-x-[1px]" />
              )}
            </button>

            <div className="flex flex-col justify-center px-1.5 min-w-[92px] sm:min-w-[110px]">
              <div className="flex items-end gap-[2.5px] h-5" aria-hidden="true">
                {bars.map((level, idx) => {
                  const heightPct = activelyAudible
                    ? Math.round(Math.max(16, Math.min(100, level * 100)))
                    : 14;
                  return (
                    <span
                      key={idx}
                      className="w-[3px] rounded-full transition-[height,opacity] duration-100"
                      style={{
                        height: `${heightPct}%`,
                        background: activelyAudible
                          ? 'linear-gradient(180deg, #FFF4D4 0%, #F5D793 48%, #E5AD45 100%)'
                          : 'rgba(229, 173, 69, 0.32)',
                        opacity: activelyAudible ? 1 : 0.65,
                      }}
                    />
                  );
                })}
              </div>
              <span className="mt-1 text-[10px] font-medium tracking-[0.14em] uppercase text-[#9EA5B4] whitespace-nowrap">
                {activelyAudible ? 'Voice Playing' : isMuted ? 'Muted' : 'Voice Paused'}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[#F5D793] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5AD45]"
              aria-label={isMuted ? 'Unmute voice introduction' : 'Mute voice introduction'}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenMediaStudio}
            className="min-h-[40px] px-3 py-1.5 rounded-xl inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5D793] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5AD45]"
          >
            <Upload className="w-4 h-4 text-[#E5AD45]" />
            <span>Add Voice</span>
          </button>
        )}
      </div>
    </div>
  );
}
