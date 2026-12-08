import { AnimatePresence, motion } from 'motion/react';
import { Volume2 } from 'lucide-react';
import { BRAND } from '../config/brand';

interface WelcomeOverlayProps {
  visible: boolean;
  hasAudio: boolean;
  dpUrl: string | null;
  onEnterWithSound: () => void;
  onEnterSilently: () => void;
}

export function WelcomeOverlay({
  visible,
  hasAudio,
  dpUrl,
  onEnterWithSound,
  onEnterSilently,
}: WelcomeOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Enter KARIM LALA Experience"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-5 py-10 text-center"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, rgba(28, 32, 42, 0.96) 0%, rgba(13, 16, 23, 0.98) 52%, rgba(9, 11, 16, 0.995) 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] rounded-full border border-[#E5AD45]/12"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="dark-luxury-card relative z-10 max-w-md w-full rounded-[28px] px-7 py-9 sm:px-9 sm:py-11 flex flex-col items-center overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#E5AD45]/75 to-transparent"
            />

            {/* Compact Circular Metallic Gold Emblem */}
            <div
              className="w-24 h-24 rounded-full p-[3.5px] mb-6"
              style={{
                background:
                  'conic-gradient(from 35deg, #8A5D12, #FFF3CE, #E5AD45, #7B510E, #F5D793, #8A5D12)',
                boxShadow:
                  '0 18px 40px rgba(0, 0, 0, 0.85), 0 0 28px rgba(229, 173, 69, 0.28)',
              }}
            >
              <div className="w-full h-full rounded-full overflow-hidden bg-[#0D1017] flex items-center justify-center border border-[#090B10]">
                {dpUrl ? (
                  <img
                    src={dpUrl}
                    alt="KARIM LALA"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-royal text-gold-metallic text-3xl font-bold tracking-[0.1em]">
                    KL
                  </span>
                )}
              </div>
            </div>

            <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#E5AD45]">
              {BRAND.heroEyebrow}
            </p>

            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-gold-gradient">
              {BRAND.name}
            </h2>

            <p className="mt-3.5 text-sm text-[#9EA5B4] leading-relaxed max-w-xs">
              {hasAudio
                ? 'Tap below to enter with the original voice introduction.'
                : 'Enter the official digital community of Karim Lala.'}
            </p>

            <button
              type="button"
              onClick={onEnterWithSound}
              className="btn-sheen mt-7 w-full min-h-[54px] px-7 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2.5 font-bold text-xs sm:text-sm tracking-[0.16em] uppercase text-[#090B10] cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D793] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14171D]"
              style={{
                background:
                  'linear-gradient(135deg, #FFF4D4 0%, #F5D793 38%, #E5AD45 82%, #C68B22 100%)',
                boxShadow:
                  '0 14px 34px -8px rgba(229, 173, 69, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
              }}
            >
              <span>ENTER EXPERIENCE</span>
              <Volume2 className="w-4 h-4 shrink-0" />
            </button>

            {hasAudio && (
              <button
                type="button"
                onClick={onEnterSilently}
                className="mt-3.5 min-h-[40px] px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase text-[#8B93A3] hover:text-[#F5D793] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5AD45] rounded-lg"
              >
                Continue without sound
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
