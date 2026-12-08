import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Film,
  ImagePlus,
  Mic,
  Play,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { PortraitAlignment } from './HeroCard';

interface MediaStudioModalProps {
  open: boolean;
  dpUrl: string | null;
  dpFileName: string | null;
  dpAlignment: PortraitAlignment;
  audioFileName: string | null;
  hasAudio: boolean;
  bgVideoUrl: string | null;
  bgVideoFileName: string | null;
  bgVideoOpacity: number;
  onClose: () => void;
  onUploadDp: (file: File) => Promise<void>;
  onRemoveDp: () => Promise<void>;
  onUpdateAlignment: (next: PortraitAlignment) => void;
  onUploadVoice: (file: File) => Promise<void>;
  onRemoveVoice: () => Promise<void>;
  onUploadBgVideo: (file: File) => Promise<void>;
  onRemoveBgVideo: () => Promise<void>;
  onUpdateBgVideoOpacity: (opacity: number) => void;
  onPreviewWelcome: () => void;
}

export function MediaStudioModal({
  open,
  dpUrl,
  dpFileName,
  dpAlignment,
  audioFileName,
  hasAudio,
  bgVideoUrl,
  bgVideoFileName,
  bgVideoOpacity,
  onClose,
  onUploadDp,
  onRemoveDp,
  onUpdateAlignment,
  onUploadVoice,
  onRemoveVoice,
  onUploadBgVideo,
  onRemoveBgVideo,
  onUpdateBgVideoOpacity,
  onPreviewWelcome,
}: MediaStudioModalProps) {
  const dpInputRef = useRef<HTMLInputElement | null>(null);
  const voiceInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const handleDpChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUploadDp(file);
    }
    e.target.value = '';
  };

  const handleVoiceChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUploadVoice(file);
    }
    e.target.value = '';
  };

  const handleVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUploadBgVideo(file);
    }
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Original Media Setup"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          style={{ backgroundColor: 'rgba(5, 6, 9, 0.88)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="dark-luxury-card relative w-full max-w-3xl rounded-[28px] p-6 sm:p-8 text-left my-auto"
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#E5AD45]">
                  Original Identity Assets
                </p>
                <h2 className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Upload DP, Voice &amp; Background Video
                </h2>
                <p className="mt-1.5 text-sm text-[#9EA5B4]">
                  Upload your original DP photo, voice introduction, and optional full-screen background video. All files stay untouched and persist locally in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#9EA5B4] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5AD45]"
                aria-label="Close media studio"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* 1. Original DP Photo */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1017] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E5AD45]">
                      01 / Original DP
                    </span>
                    {dpUrl && (
                      <button
                        type="button"
                        onClick={onRemoveDp}
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <div
                      className="w-18 h-18 rounded-full p-[3px] shrink-0"
                      style={{
                        background:
                          'conic-gradient(from 35deg, #8A5D12, #FFF3CE, #E5AD45, #7B510E, #F5D793)',
                      }}
                    >
                      <div className="w-full h-full rounded-full overflow-hidden bg-[#14171D] flex items-center justify-center">
                        {dpUrl ? (
                          <img
                            src={dpUrl}
                            alt="Uploaded DP preview"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            style={{
                              objectPosition: `${dpAlignment.focalX}% ${dpAlignment.focalY}%`,
                              transform: `scale(${dpAlignment.zoom})`,
                            }}
                          />
                        ) : (
                          <span className="font-royal text-base text-[#E5AD45]">KL</span>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {dpFileName ?? 'No photo selected'}
                      </p>
                      <p className="mt-1 text-xs text-[#9EA5B4]">
                        JPG, PNG, or WebP. Preserves exact original identity.
                      </p>
                    </div>
                  </div>

                  {dpUrl && (
                    <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] text-[#9EA5B4]">
                        <span>Vertical Alignment</span>
                        <span className="tabular-nums text-[#F5D793]">{dpAlignment.focalY}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={dpAlignment.focalY}
                        onChange={(e) =>
                          onUpdateAlignment({
                            ...dpAlignment,
                            focalY: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#E5AD45] cursor-pointer"
                        aria-label="Portrait vertical alignment"
                      />

                      <div className="flex items-center justify-between text-[11px] text-[#9EA5B4]">
                        <span>Frame Fit Scale</span>
                        <span className="tabular-nums text-[#F5D793]">
                          {dpAlignment.zoom.toFixed(2)}x
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={1.45}
                        step={0.01}
                        value={dpAlignment.zoom}
                        onChange={(e) =>
                          onUpdateAlignment({
                            ...dpAlignment,
                            zoom: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#E5AD45] cursor-pointer"
                        aria-label="Portrait scale"
                      />

                      <button
                        type="button"
                        onClick={() => onUpdateAlignment({ focalX: 50, focalY: 50, zoom: 1 })}
                        className="inline-flex items-center gap-1.5 text-[11px] text-[#9EA5B4] hover:text-[#F5D793] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset centering</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <input
                    ref={dpInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleDpChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => dpInputRef.current?.click()}
                    className="btn-sheen w-full min-h-[44px] px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#090B10] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D793]"
                    style={{
                      background:
                        'linear-gradient(135deg, #FFF4D4 0%, #F5D793 42%, #E5AD45 100%)',
                    }}
                  >
                    <ImagePlus className="w-4 h-4 shrink-0" />
                    <span>{dpUrl ? 'Replace DP' : 'Upload Original DP'}</span>
                  </button>
                </div>
              </div>

              {/* 2. Original Voice File */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0D1017] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E5AD45]">
                      02 / Original Voice
                    </span>
                    {hasAudio && (
                      <button
                        type="button"
                        onClick={onRemoveVoice}
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl border border-[#E5AD45]/25 bg-[#14171D] flex items-center justify-center shrink-0">
                      <Mic className="w-7 h-7 text-[#E5AD45]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {audioFileName ?? 'No audio selected'}
                      </p>
                      <p className="mt-1 text-xs text-[#9EA5B4]">
                        MP3, WAV, M4A, or OGG. Plays your exact voice unmodified.
                      </p>
                    </div>
                  </div>

                  {hasAudio && (
                    <div className="mt-5 pt-4 border-t border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onPreviewWelcome();
                        }}
                        className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#E5AD45]/35 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5D793] hover:bg-white/[0.06] hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Preview Enter Screen</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <input
                    ref={voiceInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleVoiceChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => voiceInputRef.current?.click()}
                    className="btn-sheen w-full min-h-[44px] px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#090B10] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D793]"
                    style={{
                      background:
                        'linear-gradient(135deg, #FFF4D4 0%, #F5D793 42%, #E5AD45 100%)',
                    }}
                  >
                    <Mic className="w-4 h-4 shrink-0" />
                    <span>{hasAudio ? 'Replace Voice Audio' : 'Upload Voice Audio'}</span>
                  </button>
                </div>
              </div>

              {/* 3. Full-Screen Background Video */}
              <div className="md:col-span-2 rounded-2xl border border-white/[0.08] bg-[#0D1017] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E5AD45]">
                      03 / Background Video
                    </span>
                    {bgVideoUrl && (
                      <button
                        type="button"
                        onClick={onRemoveBgVideo}
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl border border-[#E5AD45]/25 bg-[#14171D] flex items-center justify-center overflow-hidden shrink-0">
                      {bgVideoUrl ? (
                        <video
                          src={bgVideoUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Film className="w-7 h-7 text-[#E5AD45]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white truncate">
                        {bgVideoFileName ?? 'No background video selected'}
                      </p>
                      <p className="mt-1 text-xs text-[#9EA5B4]">
                        MP4, WebM, or MOV. Plays muted in a seamless full-screen loop behind the cards and golden particles.
                      </p>
                    </div>
                  </div>

                  {bgVideoUrl && (
                    <div className="mt-4 pt-3.5 border-t border-white/[0.06]">
                      <div className="flex items-center justify-between text-[11px] text-[#9EA5B4] mb-1.5">
                        <span>Background Visibility</span>
                        <span className="tabular-nums text-[#F5D793]">
                          {Math.round(bgVideoOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.15}
                        max={0.85}
                        step={0.01}
                        value={bgVideoOpacity}
                        onChange={(e) => onUpdateBgVideoOpacity(Number(e.target.value))}
                        className="w-full accent-[#E5AD45] cursor-pointer"
                        aria-label="Background video visibility"
                      />
                    </div>
                  )}
                </div>

                <div className="sm:w-52 shrink-0">
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="btn-sheen w-full min-h-[46px] px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#090B10] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D793]"
                    style={{
                      background:
                        'linear-gradient(135deg, #FFF4D4 0%, #F5D793 42%, #E5AD45 100%)',
                    }}
                  >
                    <Film className="w-4 h-4 shrink-0" />
                    <span>{bgVideoUrl ? 'Replace Video' : 'Upload Video'}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
