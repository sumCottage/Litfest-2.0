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
const BLANK_PAUSE_MS = 450;
const GREETING_SWEEP_MS = 3800;
const INK_WRITE_MS = 2970;
const INK_ABSORB_MS = 1950;

function RiddleDiarySection({ sectionRef }: RiddleDiarySectionProps) {
  const timersRef = useRef<number[]>([]);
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

  const coverRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const closing = phase === 'closing';
  const bookRef = useRef<ReturnType<typeof createTimeline> | null>(null);

  const finishOpening = useCallback(() => {
    updatePhase('blank');
    schedule(() => updatePhase('greeting'), BLANK_PAUSE_MS);
    schedule(() => updatePhase('writing'), BLANK_PAUSE_MS + GREETING_SWEEP_MS);
    schedule(() => updatePhase('open'), BLANK_PAUSE_MS + GREETING_SWEEP_MS + INK_WRITE_MS);
  }, [schedule, updatePhase]);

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
          finishOpening();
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
  }, [closing, finishOpening, updatePhase]);

  const beginOpenSequence = useCallback(
    (skipWait = false) => {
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
        if (window.matchMedia('(max-width: 819px)').matches) {
          // On single-page layouts CSS composites the turn over the final pose.
          // Skip the hidden second leaf and per-frame JS style updates.
          book.pause().seek(book.duration, true);
          schedule(finishOpening, book.duration);
        } else {
          book.play();
        }
      };
      if (skipWait) {
        open();
      } else {
        updatePhase('waiting');
        schedule(open, WAIT_BEFORE_OPEN_MS);
      }
    },
    [clearScheduledTimers, finishOpening, schedule, updatePhase],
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
    const book = coverRef.current?.parentElement;
    if (!book) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (phaseRef.current === 'closed') beginOpenSequence();
    }, { rootMargin: '0px 0px -20% 0px' });

    observer.observe(book);
    return () => {
      observer.disconnect();
      clearScheduledTimers();
    };
  }, [beginOpenSequence, clearScheduledTimers]);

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
      ref={sectionRef}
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

      <div className={styles.bookContainer}>
        <div className={styles.stage} data-opening={phase === 'opening'} data-closing={closing}>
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
                          <div className={styles.distressedInk}>
                            <p className="text-2xl sm:text-3xl leading-snug">
                              Hello... I&apos;m Tom Riddle.
                            </p>
                            <p className="mt-2 text-base sm:text-lg leading-relaxed text-[#2b1509]">
                              Ink remembers every whisper the world forgets — write what you seek upon these pages, and let the story answer.
                            </p>
                          </div>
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
                                <span
                                  aria-hidden="true"
                                  className={`${styles.parchmentSelect} ${styles.turningCategory}`}
                                >
                                  {category || 'Select a category'}
                                </span>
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
                              <span className={styles.distressedInk}>
                                Your ink has vanished into the parchment,{' '}
                                {submittedSnapshot?.name}.
                              </span>
                            </p>
                            <p
                              style={{ '--reply-delay': '820ms' } as React.CSSProperties}
                              className={`${styles.riddleReplyInk} text-base sm:text-lg leading-relaxed text-[#382010] max-w-sm`}
                            >
                              <span className={styles.distressedInk}>
                                The keepers of Elysium have received your note regarding{' '}
                                <span className="font-semibold">
                                  {submittedSnapshot?.category}
                                </span>
                                . Our reply shall reach you at{' '}
                                <span className="underline underline-offset-4">
                                  {submittedSnapshot?.email}
                                </span>
                                .
                              </span>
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
