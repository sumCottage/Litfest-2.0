'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, List, Mail, Pencil, User } from 'lucide-react';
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

type EnquiryCategory =
  | 'Doubts and queries'
  | 'Feedbacks and reviews'
  | 'Authors and collaboration'
  | 'Something else';

const WAIT_BEFORE_OPEN_MS = 2000;
const WAIT_BEFORE_CLOSE_MS = 4000;
const COVER_OPEN_MS = 720;
const BLANK_PAUSE_MS = 450;
const GREETING_SWEEP_MS = 3800;
const INK_WRITE_MS = 2150;
const CLOSE_BOOK_MS = 860;
const INK_ABSORB_MS = 1950;

function RiddleDiarySection({ sectionRef }: RiddleDiarySectionProps) {
  const localRef = useRef<HTMLElement | null>(null);
  const throwContainerRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const phaseRef = useRef<DiaryPhase>('closed');

  const [phase, setPhase] = useState<DiaryPhase>('closed');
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

  const beginOpenSequence = useCallback(
    (skipWait = false) => {
      clearCloseTimer();
      clearScheduledTimers();
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        updatePhase('open');
        return;
      }

      if (skipWait) {
        updatePhase('opening');
        schedule(() => updatePhase('blank'), COVER_OPEN_MS);
        schedule(() => updatePhase('greeting'), COVER_OPEN_MS + BLANK_PAUSE_MS);
        schedule(
          () => updatePhase('writing'),
          COVER_OPEN_MS + BLANK_PAUSE_MS + GREETING_SWEEP_MS,
        );
        schedule(
          () => updatePhase('open'),
          COVER_OPEN_MS + BLANK_PAUSE_MS + GREETING_SWEEP_MS + INK_WRITE_MS,
        );
        return;
      }

      updatePhase('waiting');
      schedule(() => updatePhase('opening'), WAIT_BEFORE_OPEN_MS);
      schedule(() => updatePhase('blank'), WAIT_BEFORE_OPEN_MS + COVER_OPEN_MS);
      schedule(
        () => updatePhase('greeting'),
        WAIT_BEFORE_OPEN_MS + COVER_OPEN_MS + BLANK_PAUSE_MS,
      );
      schedule(
        () => updatePhase('writing'),
        WAIT_BEFORE_OPEN_MS + COVER_OPEN_MS + BLANK_PAUSE_MS + GREETING_SWEEP_MS,
      );
      schedule(
        () => updatePhase('open'),
        WAIT_BEFORE_OPEN_MS +
          COVER_OPEN_MS +
          BLANK_PAUSE_MS +
          GREETING_SWEEP_MS +
          INK_WRITE_MS,
      );
    },
    [clearScheduledTimers, schedule, updatePhase],
  );

  const beginCloseSequence = useCallback(() => {
    const current = phaseRef.current;
    if (current === 'closed' || current === 'closing') return;

    clearScheduledTimers();
    setSubmitPhase('idle');
    setValidationNote(null);

    if (current === 'waiting') {
      updatePhase('closed');
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      updatePhase('closed');
      return;
    }

    updatePhase('closing');
    schedule(() => {
      updatePhase('closed');
    }, CLOSE_BOOK_MS);
  }, [clearScheduledTimers, schedule, updatePhase]);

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
        } else if (rect.top < -vh * 0.18) {
          const rawOut = Math.max(0, Math.min(1, (-vh * 0.18 - rect.top) / (vh * 0.56)));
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

      const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
      if (!accessKey) {
        setValidationNote(
          'Diary delivery is not configured yet (missing Web3Forms access key).',
        );
        return;
      }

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
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              access_key: accessKey,
              subject: `[LitFest Diary] ${category} — ${trimmedName}`,
              from_name: 'LitFest Tom Riddle Diary',
              name: trimmedName,
              email: trimmedEmail,
              category,
              message: trimmedMessage,
            }),
          }),
          new Promise<void>((resolve) => {
            schedule(() => resolve(), absorbDelay);
          }),
        ]);

        const data = (await res.json().catch(() => null)) as
          | { success?: boolean; message?: string }
          | null;

        if (!res.ok || !data?.success) {
          setSubmitPhase('idle');
          setSubmittedSnapshot(null);
          setValidationNote(
            data?.message ||
              'The Chamber’s ink could not be sealed right now. Please try again shortly.',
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

  const isCoverVisible =
    phase === 'closed' || phase === 'waiting' || phase === 'opening' || phase === 'closing';
  const showPages =
    phase === 'blank' ||
    phase === 'greeting' ||
    phase === 'writing' ||
    phase === 'open' ||
    phase === 'closing';

  const isFormRevealed = phase === 'writing' || phase === 'open';

  const getInkClass = (isSettled: boolean) => {
    if (phase === 'blank' || phase === 'greeting') return styles.inkHidden;
    if (phase === 'writing') return styles.inkBleedIn;
    if (phase === 'open' || phase === 'closing') {
      return isSettled ? styles.inkStatic : styles.inkBleedIn;
    }
    return styles.inkHidden;
  };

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
        <div className={styles.stage}>
          {/* EXACT TOM MARVOLO RIDDLE CLOSED DIARY (THROWN LEFT -> CENTER, OPENS BACKWARDS) */}
          {isCoverVisible && (
            <div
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
              } ${phase === 'opening' ? styles.openingCover : ''} ${
                phase === 'closing' ? styles.closingCoverReveal : ''
              }`}
            >
              <div className={styles.diaryCoverFrame}>
                <div className={styles.coverArtworkCrop}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/aistudio/image_0858ab65.png"
                    alt="Tom Marvolo Riddle leather-bound diary"
                    referrerPolicy="no-referrer"
                    className={styles.coverArtworkImg}
                  />
                </div>
              </div>
            </div>
          )}

          {/* COMPACT OPEN TWO-PAGE TOM RIDDLE DIARY SPREAD */}
          {showPages && (
            <div
              onClick={(e) => {
                const target = e.target as HTMLElement | null;
                if (target?.closest('form, input, select, textarea, button, label, a')) {
                  return;
                }
                beginCloseSequence();
              }}
              className={
                phase === 'closing' ? styles.openBookWrapClosing : styles.openBookWrap
              }
            >
              <div className={styles.leatherBinding}>
                <div className={styles.pageStack}>
                  <div className={styles.parchmentSpread}>
                    <div className={styles.spineGutter} aria-hidden="true" />

                    {/* ==================== CURSIVE DISTRESSED GREETING (APPEARS THEN FADES) ==================== */}
                    {phase === 'greeting' && (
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
                    <div className={styles.rightPage}>
                      <div
                        style={{ '--ink-delay': '320ms' } as React.CSSProperties}
                        className={`relative z-10 ${getInkClass(
                          phase === 'open' || phase === 'closing',
                        )}`}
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
                              className={isFormRevealed && phase === 'writing' ? styles.inkBleedIn : ''}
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
                              className={isFormRevealed && phase === 'writing' ? styles.inkBleedIn : ''}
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
                              className={isFormRevealed && phase === 'writing' ? styles.inkBleedIn : ''}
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
                                  <option value="Doubts and queries">Doubts and queries</option>
                                  <option value="Feedbacks and reviews">Feedbacks and reviews</option>
                                  <option value="Authors and collaboration">Authors and collaboration</option>
                                  <option value="Something else">Something else</option>
                                </select>
                                <ChevronDown
                                  className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a2b16]"
                                  aria-hidden="true"
                                />
                              </div>
                            </div>

                            <div
                              style={{ '--ink-delay': '1260ms' } as React.CSSProperties}
                              className={isFormRevealed && phase === 'writing' ? styles.inkBleedIn : ''}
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
                                isFormRevealed && phase === 'writing' ? styles.inkBleedIn : ''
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
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default memo(RiddleDiarySection);
