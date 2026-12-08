import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import { createLuxuryScene } from '../three/createLuxuryScene';

interface Scene3DProps {
  audioEnergyRef: MutableRefObject<number>;
  bgVideoUrl: string | null;
  bgVideoOpacity: number;
  bgVideoLoopEnd?: number | null;
}

export function Scene3D({
  audioEnergyRef,
  bgVideoUrl,
  bgVideoOpacity,
  bgVideoLoopEnd = null,
}: Scene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let controller: ReturnType<typeof createLuxuryScene> | null = null;
    try {
      controller = createLuxuryScene(container, audioEnergyRef, setContextLost);
    } catch {
      setContextLost(true);
    }

    return () => {
      controller?.dispose();
    };
  }, [audioEnergyRef]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !bgVideoUrl) return;

    // Strictly mute the background video permanently so its voice never plays
    video.defaultMuted = true;
    video.muted = true;
    video.volume = 0;

    const enforceSilence = () => {
      if (!video.muted || video.volume !== 0) {
        video.muted = true;
        video.volume = 0;
      }
    };

    const handleTimeUpdate = () => {
      enforceSilence();
      if (bgVideoLoopEnd && video.currentTime >= bgVideoLoopEnd) {
        video.currentTime = 0;
        void video.play().catch(() => {});
      }
    };

    const attemptPlay = () => {
      enforceSilence();
      void video.play().catch(() => {});
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('volumechange', enforceSilence);
    video.addEventListener('loadeddata', attemptPlay);
    attemptPlay();

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('volumechange', enforceSilence);
      video.removeEventListener('loadeddata', attemptPlay);
    };
  }, [bgVideoUrl, bgVideoLoopEnd]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#090B10]"
      aria-hidden="true"
    >
      {/* Subtle Golden Top-Center Ambient Base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(229, 173, 69, 0.14) 0%, rgba(20, 23, 29, 0.4) 38%, #090B10 72%)',
        }}
      />

      {/* Full-Screen Strictly Muted Cinematic Background Video */}
      {bgVideoUrl && (
        <>
          <video
            ref={videoRef}
            src={bgVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
            style={{ opacity: bgVideoOpacity }}
          />
          {/* Obsidian Luxury Contrast Scrim so cards & typography stay razor sharp */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(9, 11, 16, 0.52) 0%, rgba(9, 11, 16, 0.34) 45%, rgba(9, 11, 16, 0.72) 100%)',
            }}
          />
        </>
      )}

      {/* Transparent WebGL Canvas Layer (Floating 3D Golden Particles & Rings) */}
      <div
        ref={mountRef}
        className={`absolute inset-0 transition-opacity duration-700 ${
          contextLost ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Soft Edge Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(5, 6, 9, 0.72) 100%)',
        }}
      />
    </div>
  );
}
