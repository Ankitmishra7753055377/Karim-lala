import { useCallback, useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  BRAND,
  DEFAULT_BG_VIDEO_LOOP_END,
  DEFAULT_BG_VIDEO_NAME,
  DEFAULT_BG_VIDEO_URL,
} from './config/brand';
import {
  deleteMediaAsset,
  loadMediaAsset,
  saveMediaAsset,
} from './utils/mediaStore';
import { useVoiceEngine } from './hooks/useVoiceEngine';
import { Scene3D } from './components/Scene3D';
import { HeroCard } from './components/HeroCard';
import type { PortraitAlignment } from './components/HeroCard';
import { CommunitySections } from './components/CommunitySections';
import { AudioControlDock } from './components/AudioControlDock';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { MediaStudioModal } from './components/MediaStudioModal';

const DEFAULT_ALIGNMENT: PortraitAlignment = {
  focalX: 50,
  focalY: 50,
  zoom: 1,
};

const DEFAULT_VIDEO_OPACITY = 0.56;

export default function App() {
  const [mediaReady, setMediaReady] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const [dpUrl, setDpUrl] = useState<string | null>(null);
  const [dpFileName, setDpFileName] = useState<string | null>(null);
  const [dpAlignment, setDpAlignment] = useState<PortraitAlignment>(DEFAULT_ALIGNMENT);
  const dpBlobRef = useRef<Blob | null>(null);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string | null>(null);

  const [bgVideoUrl, setBgVideoUrl] = useState<string | null>(DEFAULT_BG_VIDEO_URL);
  const [bgVideoFileName, setBgVideoFileName] = useState<string | null>(DEFAULT_BG_VIDEO_NAME);
  const [bgVideoOpacity, setBgVideoOpacity] = useState<number>(DEFAULT_VIDEO_OPACITY);
  const [isCustomBgVideo, setIsCustomBgVideo] = useState<boolean>(false);
  const bgVideoBlobRef = useRef<Blob | null>(null);

  useEffect(() => {
    let active = true;
    let createdDpUrl: string | null = null;
    let createdAudioUrl: string | null = null;
    let createdVideoUrl: string | null = null;

    async function hydrateMedia() {
      const [storedDp, storedVoice, storedVideo] = await Promise.all([
        loadMediaAsset('dp'),
        loadMediaAsset('voice'),
        loadMediaAsset('bgVideo'),
      ]);

      if (!active) return;

      if (storedDp?.blob) {
        dpBlobRef.current = storedDp.blob;
        createdDpUrl = URL.createObjectURL(storedDp.blob);
        setDpUrl(createdDpUrl);
        setDpFileName(storedDp.fileName);
        setDpAlignment({
          focalX: storedDp.focalX ?? 50,
          focalY: storedDp.focalY ?? 50,
          zoom: storedDp.zoom ?? 1,
        });
      }

      if (storedVoice?.blob) {
        createdAudioUrl = URL.createObjectURL(storedVoice.blob);
        setAudioUrl(createdAudioUrl);
        setAudioFileName(storedVoice.fileName);
      }

      if (storedVideo?.blob) {
        bgVideoBlobRef.current = storedVideo.blob;
        createdVideoUrl = URL.createObjectURL(storedVideo.blob);
        setBgVideoUrl(createdVideoUrl);
        setBgVideoFileName(storedVideo.fileName);
        setBgVideoOpacity(storedVideo.opacity ?? DEFAULT_VIDEO_OPACITY);
        setIsCustomBgVideo(true);
      }

      setMediaReady(true);
    }

    void hydrateMedia();

    return () => {
      active = false;
      if (createdDpUrl) URL.revokeObjectURL(createdDpUrl);
      if (createdAudioUrl) URL.revokeObjectURL(createdAudioUrl);
      if (createdVideoUrl) URL.revokeObjectURL(createdVideoUrl);
    };
  }, []);

  const voice = useVoiceEngine(audioUrl, audioFileName, mediaReady);

  const handleUploadDp = useCallback(async (file: File) => {
    const nextUrl = URL.createObjectURL(file);
    dpBlobRef.current = file;
    setDpUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setDpFileName(file.name);
    setDpAlignment(DEFAULT_ALIGNMENT);

    await saveMediaAsset({
      key: 'dp',
      blob: file,
      fileName: file.name,
      mimeType: file.type,
      updatedAt: Date.now(),
      focalX: 50,
      focalY: 50,
      zoom: 1,
    });
  }, []);

  const handleUpdateAlignment = useCallback(
    (next: PortraitAlignment) => {
      setDpAlignment(next);
      if (dpBlobRef.current && dpFileName) {
        void saveMediaAsset({
          key: 'dp',
          blob: dpBlobRef.current,
          fileName: dpFileName,
          mimeType: dpBlobRef.current.type,
          updatedAt: Date.now(),
          focalX: next.focalX,
          focalY: next.focalY,
          zoom: next.zoom,
        });
      }
    },
    [dpFileName]
  );

  const handleRemoveDp = useCallback(async () => {
    dpBlobRef.current = null;
    setDpUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setDpFileName(null);
    setDpAlignment(DEFAULT_ALIGNMENT);
    await deleteMediaAsset('dp');
  }, []);

  const handleUploadVoice = useCallback(async (file: File) => {
    const nextUrl = URL.createObjectURL(file);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setAudioFileName(file.name);

    await saveMediaAsset({
      key: 'voice',
      blob: file,
      fileName: file.name,
      mimeType: file.type,
      updatedAt: Date.now(),
    });
  }, []);

  const handleRemoveVoice = useCallback(async () => {
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setAudioFileName(null);
    await deleteMediaAsset('voice');
  }, []);

  const handleUploadBgVideo = useCallback(async (file: File) => {
    const nextUrl = URL.createObjectURL(file);
    bgVideoBlobRef.current = file;
    setBgVideoUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setBgVideoFileName(file.name);
    setBgVideoOpacity(DEFAULT_VIDEO_OPACITY);
    setIsCustomBgVideo(true);

    await saveMediaAsset({
      key: 'bgVideo',
      blob: file,
      fileName: file.name,
      mimeType: file.type,
      updatedAt: Date.now(),
      opacity: DEFAULT_VIDEO_OPACITY,
    });
  }, []);

  const handleUpdateBgVideoOpacity = useCallback(
    (opacity: number) => {
      setBgVideoOpacity(opacity);
      if (bgVideoBlobRef.current && bgVideoFileName) {
        void saveMediaAsset({
          key: 'bgVideo',
          blob: bgVideoBlobRef.current,
          fileName: bgVideoFileName,
          mimeType: bgVideoBlobRef.current.type,
          updatedAt: Date.now(),
          opacity,
        });
      }
    },
    [bgVideoFileName]
  );

  const handleRemoveBgVideo = useCallback(async () => {
    bgVideoBlobRef.current = null;
    setBgVideoUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return null;
    });
    setBgVideoFileName(null);
    setBgVideoOpacity(DEFAULT_VIDEO_OPACITY);
    setIsCustomBgVideo(false);
    await deleteMediaAsset('bgVideo');
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#090B10] text-white">
      {/* Full-Screen Muted Background Video + Subtle Three.js Golden Particles */}
      <Scene3D
        audioEnergyRef={voice.audioEnergyRef}
        bgVideoUrl={bgVideoUrl}
        bgVideoOpacity={bgVideoOpacity}
        bgVideoLoopEnd={!isCustomBgVideo ? DEFAULT_BG_VIDEO_LOOP_END : null}
      />

      {/* Clean Responsive Top Navigation Bar */}
      <header
        className="fixed top-0 inset-x-0 z-30 border-b border-white/[0.06]"
        style={{ backgroundColor: 'rgba(9, 11, 16, 0.92)' }}
      >
        <div className="max-w-5xl mx-auto h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          <a
            href="#top"
            className="font-royal text-gold-metallic text-base sm:text-lg font-bold tracking-[0.18em] whitespace-nowrap shrink-0"
          >
            {BRAND.name}
          </a>

          <nav
            aria-label="Primary"
            className="flex items-center gap-5 sm:gap-8 text-xs sm:text-sm font-medium text-[#C2C8D4]"
          >
            <a
              href="#about"
              className="py-2 hover:text-[#F5D793] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#community"
              className="py-2 hover:text-[#F5D793] transition-colors whitespace-nowrap shrink-0"
            >
              Community
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-xl border border-[#E5AD45]/35 bg-[#14171D] hover:border-[#E5AD45]/70 text-[#F5D793] hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5AD45]"
              aria-label="Upload DP, voice audio, and background video"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-[#E5AD45]" />
              <span className="hidden sm:inline">Media</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Flow */}
      <main className="relative z-10 pb-14 sm:pb-20">
        <HeroCard
          dpUrl={dpUrl}
          dpAlignment={dpAlignment}
          isVoicePlaying={voice.isPlaying && !voice.isMuted}
          onOpenMediaStudio={() => setStudioOpen(true)}
        />

        <CommunitySections />
      </main>

      {/* Clean Minimal Luxury Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-[#090B10]/92 pt-12 pb-24 sm:pb-14 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          <span className="font-royal text-gold-metallic text-xl sm:text-2xl font-bold tracking-[0.2em]">
            {BRAND.name}
          </span>
          <p className="mt-2.5 text-sm text-[#9EA5B4]">
            {BRAND.footerTagline}
          </p>
          <p className="mt-6 text-xs text-[#6B7280]">
            {BRAND.copyright}
          </p>
        </div>
      </footer>

      {/* Floating Voice Introduction Controls */}
      <AudioControlDock
        hasAudio={voice.hasAudio}
        isPlaying={voice.isPlaying}
        isMuted={voice.isMuted}
        bars={voice.bars}
        onTogglePlayPause={voice.togglePlayPause}
        onToggleMute={voice.toggleMute}
        onOpenMediaStudio={() => setStudioOpen(true)}
      />

      {/* Autoplay-Gate Enter Experience Overlay */}
      <WelcomeOverlay
        visible={voice.showWelcomeOverlay}
        hasAudio={voice.hasAudio}
        dpUrl={dpUrl}
        onEnterWithSound={voice.enterExperience}
        onEnterSilently={voice.enterSilently}
      />

      {/* Owner Original DP, Voice & Background Video Upload Studio */}
      <MediaStudioModal
        open={studioOpen}
        dpUrl={dpUrl}
        dpFileName={dpFileName}
        dpAlignment={dpAlignment}
        audioFileName={audioFileName}
        hasAudio={voice.hasAudio}
        bgVideoUrl={bgVideoUrl}
        bgVideoFileName={bgVideoFileName}
        bgVideoOpacity={bgVideoOpacity}
        onClose={() => setStudioOpen(false)}
        onUploadDp={handleUploadDp}
        onRemoveDp={handleRemoveDp}
        onUpdateAlignment={handleUpdateAlignment}
        onUploadVoice={handleUploadVoice}
        onRemoveVoice={handleRemoveVoice}
        onUploadBgVideo={handleUploadBgVideo}
        onRemoveBgVideo={handleRemoveBgVideo}
        onUpdateBgVideoOpacity={handleUpdateBgVideoOpacity}
        onPreviewWelcome={voice.previewWelcomeOverlay}
      />
    </div>
  );
}
