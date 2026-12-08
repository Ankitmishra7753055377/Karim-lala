import { useCallback, useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';

const SESSION_PREF_KEY = 'karim_lala_sound_pref';
const SESSION_ENTERED_KEY = 'karim_lala_entered';

type SoundPref = 'playing' | 'paused' | 'muted';

export interface VoiceEngineState {
  hasAudio: boolean;
  audioFileName: string | null;
  isPlaying: boolean;
  isMuted: boolean;
  currentTime: number;
  duration: number;
  bars: number[];
  showWelcomeOverlay: boolean;
  autoplayBlocked: boolean;
  audioEnergyRef: MutableRefObject<number>;
  enterExperience: () => Promise<void>;
  enterSilently: () => void;
  togglePlayPause: () => Promise<void>;
  toggleMute: () => void;
  replay: () => Promise<void>;
  previewWelcomeOverlay: () => void;
}

const BAR_COUNT = 14;
const IDLE_BARS = Array.from({ length: BAR_COUNT }, () => 0.12);

function readSessionPref(): SoundPref | null {
  try {
    const val = sessionStorage.getItem(SESSION_PREF_KEY);
    if (val === 'playing' || val === 'paused' || val === 'muted') {
      return val;
    }
    return null;
  } catch {
    return null;
  }
}

function writeSessionPref(pref: SoundPref): void {
  try {
    sessionStorage.setItem(SESSION_PREF_KEY, pref);
  } catch {
    // Ignore storage restriction
  }
}

function markSessionEntered(): void {
  try {
    sessionStorage.setItem(SESSION_ENTERED_KEY, '1');
  } catch {
    // Ignore storage restriction
  }
}

export function useVoiceEngine(
  audioUrl: string | null,
  audioFileName: string | null,
  mediaReady: boolean
): VoiceEngineState {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const audioEnergyRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const currentUrlRef = useRef<string | null>(null);
  const autoplayAttemptedRef = useRef<boolean>(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(() => readSessionPref() === 'muted');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bars, setBars] = useState<number[]>(IDLE_BARS);
  const [showWelcomeOverlay, setShowWelcomeOverlay] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const ensureAudioElement = useCallback(() => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = 'auto';
      el.loop = false;
      el.crossOrigin = 'anonymous';
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  const ensureAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || typeof window === 'undefined') return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
      if (!sourceNodeRef.current) {
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.78;
        const source = audioCtxRef.current.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        sourceNodeRef.current = source;
        analyserRef.current = analyser;
        freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      }
    } catch {
      // If Web Audio graph cannot attach, native HTMLAudioElement playback still works cleanly
    }
  }, []);

  // Wire persistent native audio events once
  useEffect(() => {
    const audio = ensureAudioElement();

    const onPlay = () => {
      setIsPlaying(!audio.paused && !audio.ended);
    };
    const onPause = () => {
      setIsPlaying(false);
      audioEnergyRef.current = 0;
      setBars(IDLE_BARS);
    };
    const onEnded = () => {
      setIsPlaying(false);
      audioEnergyRef.current = 0;
      setBars(IDLE_BARS);
    };
    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };
    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const onVolumeChange = () => {
      setIsMuted(audio.muted);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('playing', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('volumechange', onVolumeChange);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('playing', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('volumechange', onVolumeChange);
    };
  }, [ensureAudioElement]);

  // Sync audio source ONLY when audioUrl actually changes (never restarts on page interactions)
  useEffect(() => {
    if (!mediaReady) return;
    const audio = ensureAudioElement();

    if (!audioUrl) {
      if (currentUrlRef.current) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        currentUrlRef.current = null;
      }
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setBars(IDLE_BARS);
      audioEnergyRef.current = 0;
      setShowWelcomeOverlay(false);
      return;
    }

    if (currentUrlRef.current === audioUrl) {
      return;
    }

    currentUrlRef.current = audioUrl;
    audio.src = audioUrl;
    audio.load();

    const pref = readSessionPref();
    if (pref === 'muted') {
      audio.muted = true;
      setIsMuted(true);
    } else {
      audio.muted = false;
      setIsMuted(false);
    }

    if (pref === 'paused') {
      setShowWelcomeOverlay(false);
      setAutoplayBlocked(false);
      return;
    }

    // Attempt genuine browser autoplay with the user's original voice
    autoplayAttemptedRef.current = true;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          ensureAnalyser();
          setIsPlaying(true);
          setAutoplayBlocked(false);
          setShowWelcomeOverlay(false);
          markSessionEntered();
          writeSessionPref(audio.muted ? 'muted' : 'playing');
        })
        .catch(() => {
          // Browser blocked autoplay with sound — honestly report not playing and present the cinematic overlay
          setIsPlaying(false);
          setAutoplayBlocked(true);
          setShowWelcomeOverlay(true);
        });
    }
  }, [audioUrl, mediaReady, ensureAudioElement, ensureAnalyser]);

  // Real-time sound-wave visualizer driven strictly by real active audio playback
  useEffect(() => {
    if (!isPlaying || isMuted) {
      cancelAnimationFrame(rafRef.current);
      audioEnergyRef.current = 0;
      setBars(IDLE_BARS);
      return;
    }

    let lastCommit = 0;

    const sample = (now: number) => {
      const audio = audioRef.current;
      if (!audio || audio.paused || audio.ended || audio.muted) {
        audioEnergyRef.current = 0;
        setBars(IDLE_BARS);
        return;
      }

      if (now - lastCommit >= 45) {
        lastCommit = now;
        const analyser = analyserRef.current;
        const data = freqDataRef.current;

        if (analyser && data) {
          analyser.getByteFrequencyData(data);
          let total = 0;
          const nextBars: number[] = [];
          const usableBins = Math.min(data.length, 24);
          for (let i = 0; i < BAR_COUNT; i++) {
            const binIndex = Math.floor((i / BAR_COUNT) * usableBins);
            const raw = data[binIndex] / 255;
            total += raw;
            nextBars.push(Math.max(0.14, Math.min(1, raw * 1.15)));
          }
          const avg = total / BAR_COUNT;
          audioEnergyRef.current = avg;
          setBars(nextBars);
        } else {
          // Only runs when HTMLAudioElement is genuinely playing & unmuted, if WebAudio analyser was unavailable
          const t = now * 0.006;
          const nextBars = Array.from({ length: BAR_COUNT }, (_, i) => {
            const wave = 0.35 + 0.3 * Math.sin(t + i * 0.7) + 0.18 * Math.cos(t * 1.4 - i * 0.5);
            return Math.max(0.16, Math.min(0.92, wave));
          });
          audioEnergyRef.current = 0.38;
          setBars(nextBars);
        }
      }

      rafRef.current = requestAnimationFrame(sample);
    };

    rafRef.current = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, isMuted]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const enterExperience = useCallback(async () => {
    markSessionEntered();
    setShowWelcomeOverlay(false);

    if (!audioUrl) {
      return;
    }

    const audio = ensureAudioElement();
    audio.muted = false;
    setIsMuted(false);
    ensureAnalyser();

    try {
      await audio.play();
      setIsPlaying(true);
      setAutoplayBlocked(false);
      writeSessionPref('playing');
    } catch {
      setIsPlaying(false);
      setAutoplayBlocked(true);
    }
  }, [audioUrl, ensureAudioElement, ensureAnalyser]);

  const enterSilently = useCallback(() => {
    markSessionEntered();
    setShowWelcomeOverlay(false);
    setAutoplayBlocked(false);
    writeSessionPref('paused');
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  const togglePlayPause = useCallback(async () => {
    if (!audioUrl) return;
    const audio = ensureAudioElement();

    if (!audio.paused && !audio.ended) {
      audio.pause();
      setIsPlaying(false);
      writeSessionPref('paused');
    } else {
      ensureAnalyser();
      if (audio.ended) {
        audio.currentTime = 0;
      }
      if (audio.muted) {
        audio.muted = false;
        setIsMuted(false);
      }
      try {
        await audio.play();
        setIsPlaying(true);
        setAutoplayBlocked(false);
        writeSessionPref('playing');
      } catch {
        setIsPlaying(false);
      }
    }
  }, [audioUrl, ensureAudioElement, ensureAnalyser]);

  const toggleMute = useCallback(() => {
    if (!audioUrl) return;
    const audio = ensureAudioElement();
    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      writeSessionPref('muted');
    } else if (!audio.paused) {
      writeSessionPref('playing');
    }
  }, [audioUrl, ensureAudioElement]);

  const replay = useCallback(async () => {
    if (!audioUrl) return;
    const audio = ensureAudioElement();
    ensureAnalyser();
    audio.currentTime = 0;
    audio.muted = false;
    setIsMuted(false);
    try {
      await audio.play();
      setIsPlaying(true);
      writeSessionPref('playing');
    } catch {
      setIsPlaying(false);
    }
  }, [audioUrl, ensureAudioElement, ensureAnalyser]);

  const previewWelcomeOverlay = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setShowWelcomeOverlay(true);
  }, []);

  return {
    hasAudio: Boolean(audioUrl),
    audioFileName,
    isPlaying,
    isMuted,
    currentTime,
    duration,
    bars,
    showWelcomeOverlay,
    autoplayBlocked,
    audioEnergyRef,
    enterExperience,
    enterSilently,
    togglePlayPause,
    toggleMute,
    replay,
    previewWelcomeOverlay,
  };
}
