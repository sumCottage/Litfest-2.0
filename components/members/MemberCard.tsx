'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles, UserRound } from 'lucide-react';
import type { MemberCardItem } from '@/data/membersData';

export const MEMBER_CARD_OVERLAY_SRC = '/assets/member-card-overlay.webp';

interface MemberCardProps {
  member: MemberCardItem;
  index: number;
}

const PLACEHOLDER_NAME_RE = /^(?:Core|Member)\s+[A-Za-z0-9]+$/i;
const LEAD_OR_CO_LEAD_RE = /\b(?:co-?)?lead\b/i;

function isPlaceholderMemberName(name: string): boolean {
  return PLACEHOLDER_NAME_RE.test(name.trim());
}

function isLeadOrCoLeadRole(role: string): boolean {
  return LEAD_OR_CO_LEAD_RE.test(role.trim());
}

/**
 * Floating Harry Potter-style Member Card.
 * Includes a subtle antique-gold glimmer loader while card images are loading.
 */
export default function MemberCard({ member, index }: MemberCardProps) {
  const floatDuration = 4.8 + (index % 4) * 0.45;
  const floatDelay = (index % 4) * 0.35;
  const enterDelay = Math.min(index, 8) * 0.08;
  const showName = !isPlaceholderMemberName(member.name);
  const isOfficeBearer = member.titleBadge === 'Core Council';
  const showRole = isOfficeBearer || isLeadOrCoLeadRole(member.role);
  const handleSizeClass = isOfficeBearer
    ? 'text-[7.5px] sm:text-[9.5px] md:text-[11px] leading-[1.12]'
    : showRole
      ? 'text-[6.5px] sm:text-[8.5px] md:text-[9.5px] leading-[1.12]'
      : 'text-[8.5px] sm:text-[11px] md:text-xs leading-tight';
  const roleSizeClass = isOfficeBearer
    ? 'text-[6.5px] sm:text-[8px] md:text-[9.5px] leading-[1.12]'
    : 'text-[5.5px] sm:text-[7.5px] md:text-[8.5px] leading-[1.12]';
  const roleClassName = `font-[family-name:var(--font-manuscript)] ${roleSizeClass} tracking-[0.1em] uppercase text-[#e2c280]/85 text-center truncate max-w-full`;
  const imageAlt = showName ? member.name : `${member.role} portrait`;

  const imgSrc = member.cardImageUrl ?? member.photoUrl;
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loaded = !imgSrc || loadedSrc === imgSrc;
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imgSrc) return;
    const rafId = window.requestAnimationFrame(() => {
      if (
        imgRef.current &&
        imgRef.current.complete &&
        imgRef.current.naturalWidth > 0
      ) {
        setLoadedSrc(imgSrc);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [imgSrc]);

  return (
    <div
      className="w-full"
      style={{
        animation: `gentleFadeIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${enterDelay}s both`,
      }}
    >
      <article
      className="group relative flex flex-col w-full aspect-[714/1024] rounded-xl md:rounded-2xl overflow-hidden transition-transform duration-300 ease-out hover:-translate-y-1.5"
      style={{
        animation: `memberFloat ${floatDuration}s ease-in-out ${floatDelay}s infinite alternate`,
        filter: 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.88))',
      }}
    >
      {/* Subtle antique-gold hover aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(196, 160, 88, 0.18) 0%, transparent 72%)',
        }}
      />

      {/* Compact Gold Glimmer Loader while image is loading or when shimmer is forced */}
      {(member.shimmer || (imgSrc && !loaded)) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-15 rounded-xl md:rounded-2xl overflow-hidden bg-[#0a0a0d] border border-[#cbb06a]/20 flex items-center justify-center"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(110deg, transparent 20%, rgba(203, 176, 106, 0.15) 50%, transparent 80%)',
              animation: 'glimmerSweep 1.35s ease-in-out infinite',
            }}
          />
          <Sparkles className="h-4 w-4 text-[#cbb06a]/55 animate-pulse" />
        </div>
      )}

      {member.cardImageUrl ? (
        /* Pre-composed full card image kept intact without cutting any edges */
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={imgRef}
          src={member.cardImageUrl}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoadedSrc(imgSrc ?? null)}
          onError={() => setLoadedSrc(imgSrc ?? null)}
          className={`absolute inset-0 z-10 h-full w-full rounded-xl md:rounded-2xl object-contain object-center select-none pointer-events-none transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <>
          {/* LAYER 1 (Behind Frame): Member Photo tucked inside the upper arch bounds */}
          <div className="absolute inset-x-[4%] top-[3.5%] bottom-[27%] z-0 rounded-t-xl overflow-hidden bg-[#08080a] flex items-center justify-center">
            {member.photoUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={member.photoUrl}
                  alt={imageAlt}
                  loading="lazy"
                  decoding="async"
                  onLoad={() => setLoadedSrc(imgSrc ?? null)}
                  onError={() => setLoadedSrc(imgSrc ?? null)}
                  className={`h-full w-full object-cover brightness-[0.96] contrast-[1.04] transition-opacity duration-300 ${
                    loaded ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    objectPosition: member.photoPosition ?? '50% 25%',
                    transform: member.photoScale
                      ? `scale(${member.photoScale})`
                      : undefined,
                    transformOrigin: member.photoPosition ?? '50% 25%',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    boxShadow: 'inset 0 0 24px 6px rgba(5, 5, 7, 0.65)',
                  }}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-[#b89a5a]/50">
                <div className="relative flex items-center justify-center h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full bg-[#0d0d10]/85">
                  <UserRound
                    className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-[#bfa264]/65"
                    aria-hidden="true"
                  />
                  <Sparkles
                    className="h-2 w-2 sm:h-2.5 sm:w-2.5 md:h-3 md:w-3 text-[#d4b878]/70 absolute -top-0.5 -right-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            )}
          </div>

          {/* LAYER 2 (On Top): Transparent Scalloped Gold Frame Overlay */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MEMBER_CARD_OVERLAY_SRC}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 z-10 h-full w-full object-fill brightness-[0.9] contrast-[1.06] saturate-[0.88] select-none pointer-events-none"
          />
        </>
      )}

      {/* LAYER 3: Dimmed Golden Designation, Member Name & @handle centered inside the bottom dark nameplate box */}
      {(showName || showRole || member.instagramUrl) && (
        <div className="absolute inset-x-[10%] bottom-[4.5%] h-[21%] z-20 flex flex-col items-center justify-center px-1.5 gap-[2px] sm:gap-[3px] md:gap-1">
          {member.instagramUrl ? (
            <a
              href={member.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={showName ? `${member.name} on Instagram` : `${member.role} on Instagram`}
              className="group/insta flex flex-col items-center gap-[2px] sm:gap-[3px] md:gap-1 max-w-full cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#cbb06a] rounded"
            >
              {showRole && <span className={roleClassName}>{member.role}</span>}
              {showName && (
                <h3
                  className={`font-[family-name:var(--font-medieval)] ${
                    isOfficeBearer
                      ? 'text-[10px] sm:text-xs md:text-[14.5px] leading-[1.12]'
                      : showRole
                        ? 'text-[8.5px] sm:text-[11px] md:text-[13.5px] leading-[1.12]'
                        : 'text-[9.5px] sm:text-xs md:text-[15px] leading-tight'
                  } tracking-[0.03em] md:tracking-[0.05em] text-[#cbb06a] group-hover/insta:text-[#ffe294] text-center truncate max-w-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)] transition-colors`}
                >
                  {member.name}
                </h3>
              )}
              <span
                className={`font-[family-name:var(--font-literary)] ${handleSizeClass} italic text-[#b79b5c] group-hover/insta:text-[#ffe294] group-hover/insta:underline underline-offset-2 text-center truncate max-w-full transition-colors`}
              >
                @{member.instagramUrl.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').split(/[/?#]/)[0]}
              </span>
            </a>
          ) : (
            <>
              {showRole && <span className={roleClassName}>{member.role}</span>}
              {showName && (
                <h3
                  className={`font-[family-name:var(--font-medieval)] ${
                    isOfficeBearer
                      ? 'text-[10px] sm:text-xs md:text-[14.5px] leading-[1.12]'
                      : showRole
                        ? 'text-[8.5px] sm:text-[11px] md:text-[13.5px] leading-[1.12]'
                        : 'text-[10px] sm:text-sm md:text-base leading-tight'
                  } tracking-[0.04em] md:tracking-[0.06em] text-[#cbb06a] text-center truncate max-w-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)]`}
                >
                  {member.name}
                </h3>
              )}
            </>
          )}
        </div>
      )}
      </article>
    </div>
  );
}
