'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const TARGET_VOLUME = 1.0;
const DUCKED_VOLUME = 0.4;
const LOW_START_VOLUME = 0.02;
const FADE_IN_MS = 2500;
const FADE_OUT_MS = 800;
const DUCK_DOWN_MS = 180;
const DUCK_UP_MS = 600;

/**
 * Plays looping castle background music (/bg-2.mp3) with a smooth
 * low-to-original volume fade when entering the castle, and fades out
 * when leaving back outside or replaying the intro.
 */
export function useCastleAudio(introComplete: boolean) {
  const scoreRef = useRef<HTMLAudioElement>(null);
  const scoreActive = useRef(false);
  const [scoreBlocked, setScoreBlocked] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const enteredRef = useRef(false);
  const duckedRef = useRef(false);
  const introCompleteRef = useRef(introComplete);
  const pendingUnlockRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    introCompleteRef.current = introComplete;
  }, [introComplete]);

  const cancelFade = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (targetVolume: number, durationMs: number, onDone?: () => void, audio = audioRef.current) => {
      if (!audio) return;
      cancelFade();

      const startVolume = audio.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = durationMs <= 0 ? 1 : Math.min(1, elapsed / durationMs);
        // Smooth sine ease from current volume to target volume
        const eased = (1 - Math.cos(Math.PI * t)) / 2;
        audio.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * eased));

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          onDone?.();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [cancelFade],
  );

  const playScore = useCallback(() => {
    const score = scoreRef.current;
    if (!scoreActive.current || !score?.paused || !soundEnabledRef.current) return;
    score.play().then(() => {
      if (!scoreActive.current || score.paused) return;
      setScoreBlocked(false);
      fadeTo(0.85, 1800, undefined, score);
    }).catch(() => {
      if (scoreActive.current && soundEnabledRef.current) setScoreBlocked(true);
    });
  }, [fadeTo]);

  const startScore = useCallback(() => {
    const score = scoreRef.current;
    if (!score || scoreActive.current) return;
    scoreActive.current = true;
    score.currentTime = 2;
    score.volume = LOW_START_VOLUME;
    playScore();
  }, [playScore]);

  const stopScore = useCallback(() => {
    if (!scoreActive.current) return;
    scoreActive.current = false;
    cancelFade();
    scoreRef.current?.pause();
    setScoreBlocked(false);
  }, [cancelFade]);

  const startFadeIn = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !enteredRef.current || !introCompleteRef.current || !soundEnabledRef.current) return;

    if (audio.paused) {
      audio.volume = LOW_START_VOLUME;
    }

    audio
      .play()
      .then(() => {
        pendingUnlockRef.current = false;
        if (enteredRef.current && introCompleteRef.current) {
          fadeTo(duckedRef.current ? DUCKED_VOLUME : TARGET_VOLUME, FADE_IN_MS);
        }
      })
      .catch(() => {
        pendingUnlockRef.current = true;
      });
  }, [fadeTo]);

  const setCastleEntered = useCallback(
    (entered: boolean) => {
      if (enteredRef.current === entered) return;
      enteredRef.current = entered;
      if (entered) stopScore();

      const audio = audioRef.current;
      if (!audio) return;

      if (entered && introCompleteRef.current) {
        startFadeIn();
      } else {
        pendingUnlockRef.current = false;
        if (!audio.paused) {
          fadeTo(0, FADE_OUT_MS, () => {
            if (!enteredRef.current || !introCompleteRef.current) {
              audio.pause();
            }
          });
        }
      }
    },
    [fadeTo, startFadeIn, stopScore],
  );

  const setCastleDucked = useCallback(
    (ducked: boolean) => {
      if (duckedRef.current === ducked) return;
      duckedRef.current = ducked;

      const audio = audioRef.current;
      if (!audio || audio.paused || !enteredRef.current || !introCompleteRef.current) return;

      fadeTo(ducked ? DUCKED_VOLUME : TARGET_VOLUME, ducked ? DUCK_DOWN_MS : DUCK_UP_MS);
    },
    [fadeTo],
  );

  useEffect(() => {
    const audio = new Audio('/bg-2.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    const handleGestureUnlock = () => {
      playScore();
      if (pendingUnlockRef.current && enteredRef.current && introCompleteRef.current) {
        startFadeIn();
      }
    };

    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
    window.addEventListener('touchstart', handleGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleGestureUnlock);

    return () => {
      window.removeEventListener('pointerdown', handleGestureUnlock);
      window.removeEventListener('touchstart', handleGestureUnlock);
      window.removeEventListener('keydown', handleGestureUnlock);
      cancelFade();
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [cancelFade, startFadeIn, playScore]);

  // Reset and stop music if the intro is replayed
  useEffect(() => {
    if (!introComplete) {
      enteredRef.current = false;
      duckedRef.current = false;
      pendingUnlockRef.current = false;
      cancelFade();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
      }
    }
  }, [introComplete, cancelFade]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      document.documentElement.dataset.soundMuted = next ? 'false' : 'true';

      const audio = audioRef.current;
      const score = scoreRef.current;
      const introFx = document.getElementById('opening-effects') as HTMLAudioElement | null;

      if (audio) audio.muted = !next;
      if (score) score.muted = !next;
      if (introFx) introFx.muted = !next;

      if (!next) {
        setScoreBlocked(false);
        if (audio && !audio.paused) audio.pause();
        if (score && !score.paused) score.pause();
      } else {
        if (enteredRef.current && introCompleteRef.current) {
          startFadeIn();
        } else if (scoreActive.current) {
          playScore();
        }
      }
      return next;
    });
  }, [playScore, startFadeIn]);

  return {
    setCastleEntered,
    setCastleDucked,
    scoreRef,
    startScore,
    stopScore,
    scoreBlocked,
    playScore,
    soundEnabled,
    toggleSound,
  };
}
