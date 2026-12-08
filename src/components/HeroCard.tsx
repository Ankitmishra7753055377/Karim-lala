import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ImagePlus } from 'lucide-react';
import { BRAND } from '../config/brand';
import { PlatformButtons } from './PlatformButtons';

export interface PortraitAlignment {
  focalX: number;
  focalY: number;
  zoom: number;
}

interface HeroCardProps {
  dpUrl: string | null;
  dpAlignment: PortraitAlignment;
  isVoicePlaying: boolean;
  onOpenMediaStudio: () => void;
}

export function HeroCard({
  dpUrl,
  dpAlignment,
  isVoicePlaying,
  onOpenMediaStudio,
}: HeroCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hoverState, setHoverState] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 20,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setHoverState({
      rx: (0.5 - py) * 4.5,
      ry: (px - 0.5) * 4.5,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setHoverState({ rx: 0, ry: 0, gx: 50, gy: 20, active: false });
  };

  return (
    <section
      id="top"
      className="relative z-10 w-full pt-24 sm:pt-28 pb-6 sm:pb-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          style={{ perspective: 1400 }}
        >
          <div
            ref={cardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              transform: `rotateX(${hoverState.rx}deg) rotateY(${hoverState.ry}deg) translateZ(0)`,
              transition: hoverState.active
                ? 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)'
                : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
              transformStyle: 'preserve-3d',
            }}
            className="dark-luxury-card relative rounded-[28px] sm:rounded-[32px] px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14 overflow-hidden"
          >
            {/* Interactive Soft Golden Lighting Sweep Across Hero Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: hoverState.active ? 1 : 0.45,
                background: `radial-gradient(560px circle at ${hoverState.gx}% ${hoverState.gy}%, rgba(229, 173, 69, 0.12), transparent 62%)`,
              }}
            />

            {/* Top Metallic Champagne Gold Specular Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#E5AD45]/75 to-transparent"
            />

            {/* Balanced Responsive Layout: Stacked Mobile-First, Harmonious Wide Split on Desktop */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Mobile Top / Desktop Right: Prominent Original DP in 3D Metallic Gold Emblem */}
              <div className="order-1 lg:order-2 lg:col-span-5 flex flex-col items-center justify-center">
                <div className="relative flex items-center justify-center">
                  {/* Cinematic Golden Glow Behind Photograph */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-8 sm:-inset-10 rounded-full transition-opacity duration-700 ${
                      isVoicePlaying ? 'opacity-100' : 'opacity-80'
                    }`}
                    style={{
                      background:
                        'radial-gradient(circle, rgba(229, 173, 69, 0.34) 0%, rgba(245, 215, 147, 0.12) 42%, transparent 72%)',
                    }}
                  />

                  <div className="relative w-[184px] h-[184px] sm:w-[220px] sm:h-[220px] lg:w-[258px] lg:h-[258px] flex items-center justify-center">
                    {/* Subtle Rotating Outer Metallic Gold Hairline Ring */}
                    <svg
                      viewBox="0 0 320 320"
                      className="pointer-events-none absolute -inset-4 sm:-inset-5 w-[calc(100%+2rem)] h-[calc(100%+2rem)] sm:w-[calc(100%+2.5rem)] sm:h-[calc(100%+2.5rem)] animate-spin-slow"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="heroRingGold" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FFF4D4" />
                          <stop offset="45%" stopColor="#E5AD45" />
                          <stop offset="100%" stopColor="#8E6116" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="160"
                        cy="160"
                        r="154"
                        fill="none"
                        stroke="url(#heroRingGold)"
                        strokeWidth="1"
                        strokeOpacity="0.45"
                      />
                      <circle
                        cx="160"
                        cy="160"
                        r="146"
                        fill="none"
                        stroke="#E5AD45"
                        strokeWidth="1.2"
                        strokeDasharray="3 9"
                        strokeOpacity="0.42"
                      />
                      {[0, 90, 180, 270].map((deg) => (
                        <g key={deg} transform={`rotate(${deg} 160 160)`}>
                          <circle cx="160" cy="6" r="2.8" fill="#F5D793" />
                        </g>
                      ))}
                    </svg>

                    {/* Sculpted 3D Metallic Gold Frame */}
                    <div
                      className="relative w-full h-full rounded-full p-[7px] sm:p-[8px]"
                      style={{
                        background:
                          'conic-gradient(from 35deg, #8A5D12, #FFF3CE, #E5AD45, #7B510E, #F5D793, #FFFFFF, #C9912A, #6F480B, #E5AD45, #8A5D12)',
                        boxShadow:
                          '0 22px 50px -10px rgba(0, 0, 0, 0.92), 0 0 36px rgba(229, 173, 69, 0.28), inset 0 2px 3px rgba(255, 250, 232, 0.85), inset 0 -3px 5px rgba(68, 42, 4, 0.85)',
                      }}
                    >
                      {/* Recessed Obsidian Inner Step */}
                      <div
                        className="relative w-full h-full rounded-full p-[4px]"
                        style={{
                          background: 'linear-gradient(145deg, #1E222B 0%, #090B10 100%)',
                          boxShadow: 'inset 0 3px 10px rgba(0, 0, 0, 0.9)',
                        }}
                      >
                        {/* Inner Champagne Lip */}
                        <div
                          className="relative w-full h-full rounded-full p-[2px] overflow-hidden"
                          style={{
                            background:
                              'linear-gradient(155deg, #FFF4D4 0%, #E5AD45 50%, #8A5D12 100%)',
                          }}
                        >
                          {/* Exact Original DP Container — Zero Filters or AI Alterations */}
                          <div className="relative w-full h-full rounded-full overflow-hidden bg-[#0D1017]">
                            {dpUrl ? (
                              <>
                                <img
                                  src={dpUrl}
                                  alt="KARIM LALA Original Portrait"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover select-none"
                                  style={{
                                    objectPosition: `${dpAlignment.focalX}% ${dpAlignment.focalY}%`,
                                    transform: `scale(${dpAlignment.zoom})`,
                                  }}
                                  draggable={false}
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 rounded-full"
                                  style={{
                                    boxShadow: 'inset 0 0 14px rgba(0, 0, 0, 0.45)',
                                  }}
                                />
                              </>
                            ) : (
                              /* Engraved KL Gold Seal Until Original DP Is Uploaded */
                              <button
                                type="button"
                                onClick={onOpenMediaStudio}
                                className="group relative w-full h-full flex flex-col items-center justify-center text-center px-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D793]"
                                style={{
                                  background:
                                    'radial-gradient(circle at 50% 35%, #1D222D 0%, #12151C 55%, #090B10 100%)',
                                }}
                                aria-label="Upload your original DP photograph"
                              >
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-3 rounded-full border border-[#E5AD45]/25"
                                />
                                <span className="font-royal text-gold-metallic text-5xl sm:text-6xl font-bold tracking-[0.08em] leading-none">
                                  KL
                                </span>
                                <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E5AD45] group-hover:text-[#FFF4D4] transition-colors">
                                  <ImagePlus className="w-3.5 h-3.5" />
                                  <span>Upload DP</span>
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Below DP / Desktop Left: Eyebrow, Heading, Copy & 3 Full-Width Join Buttons */}
              <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
                <p className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-[#E5AD45]">
                  {BRAND.heroEyebrow}
                </p>

                <h1 className="mt-3.5 text-[clamp(2.25rem,5.4vw,3.85rem)] font-extrabold leading-[1.08] tracking-tight text-balance">
                  <span className="block text-white">{BRAND.heroPrefix}</span>
                  <span className="block text-gold-gradient mt-0.5">
                    {BRAND.heroHighlight}
                  </span>
                </h1>

                <p className="mt-4 sm:mt-5 text-[15px] sm:text-base leading-relaxed text-[#9EA5B4] max-w-xl">
                  {BRAND.heroDescription}
                </p>

                {/* Three Full-Width Premium Join Buttons Inside Hero Card */}
                <div className="mt-7 sm:mt-8 w-full max-w-md lg:max-w-lg">
                  <PlatformButtons layout="stack" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
