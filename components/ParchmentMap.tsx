'use client';

import { memo, useEffect, useRef, type RefObject } from 'react';
import FootstepTrail from './FootstepTrail';
import { SnitchArtwork } from './SnitchCursor';
import styles from './ParchmentMap.module.css';
import eventMap from './events/EventMap.module.css';

export default memo(function ParchmentMap({ sectionRef }: {
  sectionRef: RefObject<HTMLElement | null>;
}) {
  const frame = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting || entry.boundingClientRect.top > 0) {
        entry.target.toggleAttribute('data-reached', entry.isIntersecting);
      }
    });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="who-are-we" aria-label="Who Are We?" className={styles.sheet}>
      <div className={styles.lifter} aria-hidden="true">
        <SnitchArtwork />
      </div>
      <div className={styles.route} aria-hidden="true">
        <FootstepTrail route="castle" />
        <mark>
          <svg viewBox="0 0 80 80" fill="currentColor">
            <path d="M6 9Q15 8 23 14L72 70 60 66Q29 37 6 9M12 73Q17 57 30 44L63 5 72 7Q62 27 19 70Z" />
            <path d="M6 68 60 6 23 52ZM9 16 42 45 70 77Z"/>
          </svg>
        </mark>
      </div>
      <div data-destination className={styles.destination}>
        <figure ref={frame} className={eventMap.rollReveal} role="img" aria-label="A moonlit castle in an ornate enchanted frame" />
        <div data-inscription>
          <h2>Who Are We?</h2>
          <p>We’re the Literary Club. At Elysium, we bring storytellers, poets and debaters together on one stage.</p>
        </div>
      </div>
      <div className={eventMap.connector} aria-hidden="true">
        <FootstepTrail route="archive" />
      </div>
    </section>
  );
});
