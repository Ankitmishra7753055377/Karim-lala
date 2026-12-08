import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BRAND, INFO_CARDS } from '../config/brand';
import type { InfoCardConfig } from '../config/brand';
import { PlatformButtons } from './PlatformButtons';

interface TiltInfoCardProps {
  card: InfoCardConfig;
  index: number;
}

function TiltInfoCard({ card, index }: TiltInfoCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 20, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 20, active: false });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.62, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1100 }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
          transition: tilt.active
            ? 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
          transformStyle: 'preserve-3d',
        }}
        className="dark-luxury-card dark-luxury-card-hover group relative h-full rounded-[22px] p-6 sm:p-7 overflow-hidden flex flex-col justify-between"
      >
        {/* Subtle Mouse-Following Golden Edge Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${tilt.gx}% ${tilt.gy}%, rgba(229, 173, 69, 0.13), transparent 65%)`,
          }}
        />

        {/* Delicate Top Golden Hairline On Hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-[#E5AD45]/60 to-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-300"
        />

        <div className="relative z-10">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E5AD45] tabular-nums">
            {card.code}
          </p>

          <h2 className="mt-4 text-xl sm:text-[22px] font-bold tracking-tight text-white">
            {card.title}
          </h2>

          <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#9EA5B4]">
            {card.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export function CommunitySections() {
  return (
    <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
      {/* SECTION 5: THREE INFORMATION CARDS */}
      <section aria-label="Community Highlights" className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
          {INFO_CARDS.map((card, idx) => (
            <TiltInfoCard key={card.code} card={card} index={idx} />
          ))}
        </div>
      </section>

      {/* SECTION 6: ABOUT SECTION */}
      <section id="about" className="max-w-5xl mx-auto scroll-mt-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
          className="dark-luxury-card relative rounded-[28px] px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(229, 173, 69, 0.14) 0%, transparent 70%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#E5AD45]/55 to-transparent"
          />

          <div className="relative z-10 max-w-2xl">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-[#E5AD45]">
              {BRAND.aboutEyebrow}
            </p>
            <h2 className="mt-3.5 text-[clamp(1.9rem,4.2vw,3rem)] font-extrabold tracking-tight text-white leading-[1.12] text-balance">
              {BRAND.aboutHeading}
            </h2>
            <p className="mt-4 sm:mt-5 text-[15px] sm:text-base leading-relaxed text-[#9EA5B4]">
              {BRAND.aboutDescription}
            </p>
          </div>
        </motion.div>
      </section>

      {/* SECTION 7: STAY CONNECTED SECTION */}
      <section id="community" className="max-w-5xl mx-auto scroll-mt-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
          className="dark-luxury-card relative rounded-[28px] px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[420px] h-56 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse, rgba(229, 173, 69, 0.13) 0%, transparent 72%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#E5AD45]/65 to-transparent"
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-[#E5AD45]">
              OFFICIAL PLATFORMS
            </p>
            <h2 className="mt-3 text-[clamp(1.95rem,4.2vw,3rem)] font-extrabold tracking-tight text-gold-gradient leading-[1.12] text-balance">
              {BRAND.stayConnectedHeading}
            </h2>

            <div className="mt-7 sm:mt-9 w-full">
              <PlatformButtons layout="grid" />
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
