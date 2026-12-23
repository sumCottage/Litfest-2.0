'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createTimeline } from 'animejs';
import { ArrowRight, ChevronDown, List, Mail, Pencil, User } from 'lucide-react';
import { enquiryCategories } from '@/lib/diaryContact';
import styles from './RiddleDiary.module.css';

interface RiddleDiarySectionProps {
  sectionRef?: React.RefObject<HTMLElement | null>;
}

type DiaryPhase =
  | 'closed'
  | 'waiting'
  | 'opening'
  | 'blank'
  | 'greeting'
  | 'writing'
  | 'open'
  | 'closing';

type SubmitPhase = 'idle' | 'absorbing' | 'replied';

type EnquiryCategory = (typeof enquiryCategories)[number];

const WAIT_BEFORE_OPEN_MS = 2000;
const WAIT_BEFORE_CLOSE_MS = 4000;
const BLANK_PAUSE_MS = 450;
const GREETING_SWEEP_MS = 3800;
const INK_WRITE_MS = 2970;
const INK_ABSORB_MS = 1950;

function RiddleDiarySection({ sectionRef }: RiddleDiarySectionProps) {
  const localRef = useRef<HTMLElement | null>(null);
  const throwContainerRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const phaseRef = useRef<DiaryPhase>('closed');

  const [phase, setPhase] = useState<DiaryPhase>('closed');
  const [closingFrom, setClosingFrom] = useState<DiaryPhase>('closed');
  const [submitPhase, setSubmitPhase] = useState<SubmitPhase>('idle');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<EnquiryCategory | ''>('');
  const [message, setMessage] = useState('');
  const [validationNote, setValidationNote] = useState<string | null>(null);
  const [submittedSnapshot, setSubmittedSnapshot] = useState<{
    name: string;
    email: string;
    category: string;
  } | null>(null);

  const updatePhase = useCallback((next: DiaryPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const setCombinedRef = useCallback(
    (node: HTMLElement | null) => {
      localRef.current = node;
      if (sectionRef) {
        sectionRef.current = node;
      }
    },
    [sectionRef],
  );

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const coverRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const closing = phase === 'closing';
  const bookRef = useRef<ReturnType<typeof createTimeline> | null>(null);

  useLayoutEffect(() => {
    const cover = coverRef.current;
    const pages = pagesRef.current;
    const stage = cover?.parentElement;
    const leaf = pages?.querySelector('[data-leaf]');
    if (!cover || !pages || !stage || !leaf) return;

    const book = createTimeline({
      id: 'Diary binding',
      autoplay: false,
      onComplete: () => {
        if (phaseRef.current === 'closing') {
          updatePhase('closed');
        } else if (phaseRef.current === 'opening') {
          updatePhase('blank');
          schedule(() => updatePhase('greeting'), BLANK_PAUSE_MS);
          schedule(() => updatePhase('writing'), BLANK_PAUSE_MS + GREETING_SWEEP_MS);
          schedule(() => updatePhase('open'), BLANK_PAUSE_MS + GREETING_SWEEP_MS + INK_WRITE_MS);
        }
      },
    });
    if (closing) {
      book.add(cover, {
        id: 'Swing leather cover',
        rotateY: { from: 0, to: 155 },
        x: { from: '0%', to: '-50%' },
        opacity: { from: 1, to: 0, delay: 300, duration: 220 },
        duration: 880, ease: 'inOutSine',
      }, 0);
      book.add(pages, {
        id: 'Unfold parchment',
        rotateY: { from: -48, to: 0 },
        scaleX: { from: 0.6, to: 1 },
        scaleY: { from: 0.92, to: 1 },
        opacity: { from: 0, to: 1, duration: 240 },
        duration: 760, ease: 'out(3)',
      }, 220);
    } else {
      // Move the entire book so the cover and paper share one hinge.
      book.set(pages, { id: 'Fold right page', '--fold': '50%' }, 0);
      book.add(stage, {
        id: 'Center diary spread',
        '--closed-amount': { from: 1, to: 0 },
        duration: 1100, ease: 'inOutSine',
      }, 0);
      book.add(pages, {
        id: 'Reveal bound pages',
        opacity: { from: 0, to: 1 },
        duration: 120, ease: 'linear',
      }, 0);
      book.add(cover, {
        id: 'Lift diary cover',
        rotateY: { from: 0, to: 90 },
        opacity: { from: 1, to: 0, delay: 532, duration: 28 },
        duration: 560, ease: 'in(2)',
      }, 0);
      book.add(leaf, {
        id: 'Open right leaf',
        rotateY: { from: -90, to: 0 },
        opacity: { from: 0, to: 1, duration: 28 },
        duration: 560, ease: 'out(2)',
      }, 560);
      book.set(pages, { id: 'Reveal resting spread', '--fold': '-40%' }, 1080);
      book.add(leaf, {
        id: 'Settle turned page', opacity: { from: 1, to: 0 }, duration: 100,
      }, 1080);
    }
    book.init();
    bookRef.current = book;
    if (closing) book.seek(book.duration, true).reverse();
    return () => {
      book.revert();
      bookRef.current = null;
    };
  }, [closing, schedule, updatePhase]);

  const beginOpenSequence = useCallback(
    (skipWait = false) => {
      clearCloseTimer();
      clearScheduledTimers();
      const book = bookRef.current;
      if (!book) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        book.pause().seek(book.duration, true);
        updatePhase('open');
        return;
      }
      const open = () => {
        const cover = coverRef.current;
        const stage = cover?.parentElement;
        if (!cover || !stage) return;
        const widthRatio = cover.offsetWidth / stage.offsetWidth;
        const heightRatio = cover.offsetHeight / stage.offsetHeight;
        stage.style.setProperty('--cover-width', String(widthRatio));
        stage.style.setProperty('--cover-height', String(heightRatio));
        updatePhase('opening');
        book.play();
      };
      if (skipWait) {
        open();
      } else {
        updatePhase('waiting');
        schedule(open, WAIT_BEFORE_OPEN_MS);
      }
    },
    [clearCloseTimer, clearScheduledTimers, schedule, updatePhase],
  );

  const beginCloseSequence = useCallback(() => {
    const book = bookRef.current;
    const current = phaseRef.current;
    if (!book || current === 'closed' || current === 'closing') return;
    clearScheduledTimers();
    setSubmitPhase('idle');
    setValidationNote(null);
    if (current === 'waiting' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      book.pause().seek(0, true);
      updatePhase('closed');
      return;
    }
    setClosingFrom(current);
    updatePhase('closing');
  }, [clearScheduledTimers, updatePhase]);

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const updateScrollAndThrow = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Scroll-driven throw trajectory:
      // Scrolling into diary -> flies in from small on left to full-size center
      // Scrolling past downward -> closes & flies from center out toward right end
      // Scrolling back up -> flies from center back out toward left end (or returns from right)
      const throwEl = throwContainerRef.current;
      if (throwEl) {
        if (prefersReducedMotion) {
          throwEl.style.transform = 'none';
          throwEl.style.opacity = '1';
        } else if (rect.top > vh * 0.12) {
          const rawIn = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.73)));
          const eased = 1 - Math.pow(1 - rawIn, 2.4);
          const arcLift = Math.sin(eased * Math.PI) * -28 * (1 - eased);
          const tx = (1 - eased) * -58;
          const ty = (1 - eased) * -18 + arcLift;
          const scale = 0.36 + eased * 0.64;
          const rot = (1 - eased) * -22;
          throwEl.style.transform =
            eased >= 0.998
              ? 'none'
              : `translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
          throwEl.style.opacity = String(Math.min(1, eased * 1.15));
        } else if (rect.bottom < vh * 0.7) {
          const rawOut = Math.max(0, Math.min(1, (vh * 0.7 - rect.bottom) / (vh * 0.56)));
          const easedOut = Math.pow(rawOut, 1.45);
          const arcLift = Math.sin(easedOut * Math.PI) * -26;
          const tx = easedOut * 55;
          const ty = easedOut * 18 + arcLift;
          const scale = 1 - easedOut * 0.64;
          const rot = easedOut * 22;
          throwEl.style.transform = `translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
          throwEl.style.opacity = String(1 - easedOut * 0.88);
        } else {
          throwEl.style.transform = 'none';
          throwEl.style.opacity = '1';
        }
      }

      const landedInView = rect.top <= vh * 0.55 && rect.bottom >= vh * 0.35;
      const scrolledAway = rect.top > vh * 0.68 || rect.bottom < vh * 0.22;

      if (!scrolledAway) {
        clearCloseTimer();
      }

      if (landedInView && phaseRef.current === 'closed') {
        beginOpenSequence(false);
      } else if (
        scrolledAway &&
        phaseRef.current !== 'closed' &&
        phaseRef.current !== 'closing' &&
        closeTimerRef.current === null
      ) {
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          beginCloseSequence();
        }, WAIT_BEFORE_CLOSE_MS);
      }
    };

    const observer = new IntersectionObserver(
      () => {
        updateScrollAndThrow();
      },
      { threshold: [0, 0.1, 0.25, 0.5, 0.75] },
    );

    observer.observe(el);
    window.addEventListener('scroll', updateScrollAndThrow, { passive: true });
    window.addEventListener('resize', updateScrollAndThrow, { passive: true });
    updateScrollAndThrow();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateScrollAndThrow);
      window.removeEventListener('resize', updateScrollAndThrow);
      clearCloseTimer();
      clearScheduledTimers();
    };
  }, [beginCloseSequence, beginOpenSequence, clearCloseTimer, clearScheduledTimers]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitPhase !== 'idle') return;

      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      const trimmedMessage = message.trim();

      if (!trimmedName || !trimmedEmail || !category || !trimmedMessage) {
        setValidationNote(
          'Please inscribe your name, email address, topic, and message before sealing the page.',
        );
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setValidationNote('Please enter a valid email address so our owls may reach you.');
        return;
      }

      const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
      if (!accessKey) {
        setValidationNote('Diary delivery is not configured yet.');
        return;
      }

      const formData = new FormData();
      formData.set('access_key', accessKey);
      formData.set('subject', `[LitFest Diary] ${category} — ${trimmedName}`);
      formData.set('from_name', 'LitFest Tom Riddle Diary');
      formData.set('name', trimmedName);
      formData.set('email', trimmedEmail);
      formData.set('category', category);
      formData.set('message', trimmedMessage);

      setValidationNote(null);
      setSubmittedSnapshot({
        name: trimmedName,
        email: trimmedEmail,
        category,
      });
      setSubmitPhase('absorbing');

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const absorbDelay = prefersReducedMotion ? 50 : INK_ABSORB_MS;

      try {
        const [res] = await Promise.all([
          fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            signal: AbortSignal.timeout(20000),
            headers: { Accept: 'application/json' },
            body: formData,
          }),
          new Promise<void>((resolve) => {
            schedule(() => resolve(), absorbDelay);
          }),
        ]);

        const data = (await res.json().catch(() => null)) as
          | { success?: boolean; message?: string }
          | null;

        if (!res.ok || data?.success !== true) {
          setSubmitPhase('idle');
          setSubmittedSnapshot(null);
          setValidationNote(
            typeof data?.message === 'string' && data.message.trim()
              ? data.message
              : `Could not send your message (HTTP ${res.status}). Please try again.`,
          );
          return;
        }

        setSubmitPhase('replied');
        setName('');
        setEmail('');
        setCategory('');
        setMessage('');
      } catch {
        setSubmitPhase('idle');
        setSubmittedSnapshot(null);
        setValidationNote(
          'Could not reach the owl post (network error). Please check your connection and try again.',
        );
      }
    },
    [category, email, message, name, schedule, submitPhase],
  );

  const handleWriteAnother = useCallback(() => {
    setSubmitPhase('idle');
    setSubmittedSnapshot(null);
    setValidationNote(null);
  }, []);

  const canOpen = phase === 'closed' || phase === 'waiting';
  const canClose = phase === 'blank' || phase === 'greeting' || phase === 'writing' || phase === 'open';
  const isFormRevealed = phase === 'writing' || phase === 'open';

  const pagePhase = phase === 'closing' ? closingFrom : phase;
  const inkClass = pagePhase === 'writing' ? styles.inkBleedIn
    : pagePhase === 'open' ? styles.inkStatic : styles.inkHidden;

  return (
    <section
      id="diary"
      ref={setCombinedRef}
      aria-labelledby="diary-section-heading"
      className={styles.section}
    >
      {/* Organic SVG displacement filter for Chamber-of-Secrets distressed cursive ink */}
      <svg aria-hidden="true" className="sr-only" width="0" height="0">
        <defs>
          <filter id="riddle-ink-bleed">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.45"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Chamber of Secrets Hall Backdrop */}
      <div className={styles.chamberBackdrop} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/chamber-secrets-backdrop.jpg"
          alt=""
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className={styles.chamberBackdropImg}
        />
        <div className={styles.chamberBackdropScrim} />
      </div>

      {/* Atmospheric Chamber Heading Above Diary */}
      <header className={styles.headingHeader}>
        <h2 id="diary-section-heading" className={styles.headingTitle}>
          Write Upon the Diary
        </h2>
        <p className={styles.headingWhisper}>
          Every word leaves a trace in the Chamber&apos;s parchment
        </p>
      </header>

      <div ref={throwContainerRef} className={styles.throwContainer}>
        <div className={styles.stage} data-opening={phase === 'opening'}>
            {/* The cover and spread share a grid cell throughout the turn. */}
            <div
              ref={coverRef}
              inert={!canOpen}
              role="button"
              tabIndex={0}
              aria-label="Open Tom Riddle's diary"
              onClick={() => {
                if (phaseRef.current === 'closed' || phaseRef.current === 'waiting') {
                  beginOpenSequence(true);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (phaseRef.current === 'closed' || phaseRef.current === 'waiting') {
                    beginOpenSequence(true);
                  }
                }
              }}
              className={`${styles.closedWrap} cursor-pointer ${
                phase === 'waiting' ? styles.waitingCover : ''
              }`}
            >
              <div className={styles.diaryCoverFrame}>
                <div className={styles.coverArtworkCrop}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/webp/diary-cover.webp"
                    alt="Tom Marvolo Riddle leather-bound diary"
                    referrerPolicy="no-referrer"
                    className={styles.coverArtworkImg}
                  />
                </div>
              </div>
            </div>

            <div
              ref={pagesRef}
              inert={!canClose}
              onClick={(e) => {
                const target = e.target as HTMLElement | null;
                if (target?.closest('form, input, select, textarea, button, label, a')) {
                  return;
                }
                beginCloseSequence();
              }}
              className={styles.openBookWrap}
            >
              <div className={styles.leatherBinding}>
                <div className={styles.pageStack}>
                  <div className={styles.parchmentSpread}>
                    <div className={styles.spineGutter} aria-hidden="true" />

                    {/* ==================== CURSIVE DISTRESSED GREETING (APPEARS THEN FADES) ==================== */}
                    {pagePhase === 'greeting' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 sm:px-10"
                      >
                        <div className={`${styles.riddleGreetingFade} max-w-md text-center`}>
                          <p className="text-2xl sm:text-3xl leading-snug">
                            Hello... I&apos;m Tom Riddle.
                          </p>
                          <p className="mt-2 text-base sm:text-lg leading-relaxed text-[#2b1509]">
                            Ink remembers every whisper the world forgets — write what you seek upon these pages, and let the story answer.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ==================== LEFT PAGE (BLANK WEATHERED PARCHMENT) ==================== */}
                    <div className={styles.leftPage} aria-hidden="true" />

                    <div className={styles.mobileSpineSeam} aria-hidden="true" />

                    {/* ==================== RIGHT PAGE (INK UNDERLINE FORM DIRECTLY ON PARCHMENT) ==================== */}
                    <div className={styles.rightPage} inert={!isFormRevealed}>
                      <div
                        style={{ '--ink-delay': '320ms' } as React.CSSProperties}
                        className={`relative z-10 ${inkClass}`}
                      >
                        {submitPhase !== 'replied' ? (
                          <form
                            onSubmit={handleSubmit}
                            noValidate
                            className={`flex flex-col gap-3 ${
                              submitPhase === 'absorbing' ? styles.inkAbsorbing : ''
                            }`}
                          >
                            <div
                              style={{ '--ink-delay': '540ms' } as React.CSSProperties}
                              className={pagePhase === 'writing' ? styles.inkBleedIn : ''}
                            >
                              <label htmlFor="diary-name" className={styles.inkLabel}>
                                Name
                              </label>
                              <div className="relative">
                                <User
                                  className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a2b16]"
                                  aria-hidden="true"
                                />
                                <input
                                  id="diary-name"
                                  type="text"
                                  value={name}
                                  onChange={(e) => {
                                    setName(e.target.value);
                                    setValidationNote(null);
                                  }}
                                  placeholder="Enter your full name"
                                  required
                                  className={styles.parchmentInput}
                                />
                              </div>
                            </div>

                            <div
                              style={{ '--ink-delay': '780ms' } as React.CSSProperties}
                              className={pagePhase === 'writing' ? styles.inkBleedIn : ''}
                            >
                              <label htmlFor="diary-email" className={styles.inkLabel}>
                                Email address
                              </label>
                              <div className="relative">
                                <Mail
                                  className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a2b16]"
                                  aria-hidden="true"
                                />
                                <input
                                  id="diary-email"
                                  type="email"
                                  value={email}
                                  onChange={(e) => {
                                    setEmail(e.target.value);
                                    setValidationNote(null);
                                  }}
                                  placeholder="Enter your email address"
                                  required
                                  className={styles.parchmentInput}
                                />
                              </div>
                            </div>

                            <div
                              style={{ '--ink-delay': '1020ms' } as React.CSSProperties}
                              className={pagePhase === 'writing' ? styles.inkBleedIn : ''}
                            >
                              <label htmlFor="diary-category" className={styles.inkLabel}>
                                What is this about?
                              </label>
                              <div className="relative">
                                <List
                                  className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a2b16]"
                                  aria-hidden="true"
                                />
                                <select
                                  id="diary-category"
                                  value={category}
                                  onChange={(e) => {
                                    setCategory(e.target.value as EnquiryCategory | '');
                                    setValidationNote(null);
                                  }}
                                  required
                                  className={styles.parchmentSelect}
                                >
                                  <option value="">Select a category</option>
                                  {enquiryCategories.map((topic) => (
                                    <option key={topic} value={topic}>{topic}</option>
                                  ))}
                                </select>
                                <ChevronDown
                                  className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a2b16]"
                                  aria-hidden="true"
                                />
                              </div>
                            </div>

                            <div
                              style={{ '--ink-delay': '1260ms' } as React.CSSProperties}
                              className={pagePhase === 'writing' ? styles.inkBleedIn : ''}
                            >
                              <label htmlFor="diary-message" className={styles.inkLabel}>
                                Your message
                              </label>
                              <div className="relative">
                                <Pencil
                                  className="pointer-events-none absolute left-1 top-2.5 h-4 w-4 text-[#4a2b16]"
                                  aria-hidden="true"
                                />
                                <textarea
                                  id="diary-message"
                                  value={message}
                                  onChange={(e) => {
                                    setMessage(e.target.value);
                                    setValidationNote(null);
                                  }}
                                  placeholder="Write your message here..."
                                  rows={3}
                                  required
                                  className={styles.parchmentTextarea}
                                />
                              </div>
                            </div>

                            {validationNote && (
                              <p
                                role="alert"
                                className="font-[family-name:var(--font-literary)] italic text-xs sm:text-sm text-[#701612]"
                              >
                                {validationNote}
                              </p>
                            )}

                            <div
                              style={{ '--ink-delay': '1520ms' } as React.CSSProperties}
                              className={`pt-1 ${
                                pagePhase === 'writing' ? styles.inkBleedIn : ''
                              }`}
                            >
                              <button
                                type="submit"
                                disabled={submitPhase === 'absorbing'}
                                className={styles.submitBtn}
                              >
                                <span>
                                  {submitPhase === 'absorbing'
                                    ? 'Absorbing ink...'
                                    : 'Send your message'}
                                </span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center py-6 px-2 gap-4">
                            <p
                              style={{ '--reply-delay': '120ms' } as React.CSSProperties}
                              className={`${styles.riddleReplyInk} text-xl sm:text-2xl leading-snug text-[#1f1007]`}
                            >
                              Your ink has vanished into the parchment,{' '}
                              {submittedSnapshot?.name}.
                            </p>
                            <p
                              style={{ '--reply-delay': '820ms' } as React.CSSProperties}
                              className={`${styles.riddleReplyInk} text-base sm:text-lg leading-relaxed text-[#382010] max-w-sm`}
                            >
                              The keepers of Elysium have received your note regarding{' '}
                              <span className="font-semibold">
                                {submittedSnapshot?.category}
                              </span>
                              . Our reply shall reach you at{' '}
                              <span className="underline underline-offset-4">
                                {submittedSnapshot?.email}
                              </span>
                              .
                            </p>
                            <div
                              style={{ '--reply-delay': '1450ms' } as React.CSSProperties}
                              className="pt-1"
                            >
                              <button
                                type="button"
                                onClick={handleWriteAnother}
                                className={styles.submitBtn}
                              >
                                <span>Write another entry</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div data-leaf="" aria-hidden="true" className={`${styles.parchmentSpread} ${styles.turningLeaf}`} />
            </div>
        </div>
      </div>
    </section>
  );
}

export default memo(RiddleDiarySection);
