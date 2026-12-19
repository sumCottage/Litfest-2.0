'use client';

import { memo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  CORE_MEMBERS,
  ELYSIUM_MEMBERS,
  MEMBER_TEAMS,
  type MemberTeamId,
} from '@/data/membersData';
import MemberCard from '@/components/members/MemberCard';

interface MeetOurMembersSectionProps {
  sectionRef?: React.RefObject<HTMLElement | null>;
}

/**
 * "Meet Our Members" section rendered over the wooden desk.
 * Initially displays 4 Core Council cards with a "Tap to See More" toggle that
 * reveals a vertical left-side domain selector and right-side domain members grid.
 */
function MeetOurMembersSection({
  sectionRef,
}: MeetOurMembersSectionProps) {
  const [showDomains, setShowDomains] = useState(false);
  const [activeTeam, setActiveTeam] = useState<MemberTeamId>('design');

  const visibleMembers = ELYSIUM_MEMBERS.filter(
    (member) => member.team === activeTeam,
  );

  return (
    <section
      id="meet-our-members"
      ref={sectionRef}
      aria-labelledby="meet-our-members-heading"
      className="relative z-20 flex flex-col items-center justify-start md:justify-center w-full min-h-[88svh] md:min-h-screen px-3 sm:px-6 lg:px-10 pt-[calc(env(safe-area-inset-top)+4.25rem)] sm:pt-20 pb-24 sm:pb-28"
    >
      {/* Top Heading */}
      <header
        className={`relative z-10 text-center ${
          showDomains ? 'mb-3 sm:mb-4 md:mb-5' : 'mb-5 sm:mb-7'
        }`}
      >
        <h2
          id="meet-our-members-heading"
          className="font-[family-name:var(--font-medieval)] text-2xl sm:text-4xl lg:text-[2.6rem] tracking-[0.08em] text-[#eef6f5] text-shadow-[0_4px_18px_rgba(0,0,0,0.92)]"
        >
          Meet Our Members
        </h2>
        <p className="mt-1 font-[family-name:var(--font-manuscript)] text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#d8b878]/85">
          {showDomains ? 'Guild Domains' : 'Office Bearers'}
        </p>
      </header>

      {/* CORE VIEW: 4 Core Cards + "Tap to See More" */}
      {!showDomains && (
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center animate-gentle-fade">
          <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6 items-stretch">
            {CORE_MEMBERS.map((member, index) => (
              <MemberCard key={member.id} member={member} index={index} />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowDomains(true)}
            className="mt-8 sm:mt-10 inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-transparent border border-[#c9a460]/75 hover:border-[#ecc977] text-[#f5e6c4] hover:text-white font-[family-name:var(--font-medieval)] text-xs sm:text-sm tracking-[0.12em] uppercase transition-all duration-200 shadow-[0_0_20px_rgba(201,164,96,0.18)] hover:shadow-[0_0_26px_rgba(201,164,96,0.34)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a460]"
          >
            <span>Tap to See More</span>
            <ChevronDown className="h-4 w-4 text-[#d8b878]" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* EXPANDED DOMAINS VIEW: Vertical Domain List on Left + Members on Right */}
      {showDomains && (
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center animate-gentle-fade">
          {/* Collapse / Back to Core Control */}
          <div className="w-full flex justify-center mb-3 sm:mb-4 md:mb-6">
            <button
              type="button"
              onClick={() => setShowDomains(false)}
              className="inline-flex items-center gap-2 min-h-[36px] sm:min-h-[40px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg bg-[#501b20] hover:bg-[#70292b] border border-[#d4aa64] hover:border-[#ffe2a1] text-[#ffedc6] shadow-md hover:text-white font-[family-name:var(--font-medieval)] text-xs sm:text-sm tracking-[0.1em] uppercase transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a460]"
            >
              <ChevronUp className="h-4 w-4 text-[#d8b878]" aria-hidden="true" />
              <span>Back to Office Bearers</span>
            </button>
          </div>

          {/* Horizontal Domain Selector (mobile) / Left Vertical Sidebar (desktop) + Members Grid */}
          <div className="w-full grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 sm:gap-4 md:gap-8 items-start">
            {/* Domain Selector */}
            <div
              role="tablist"
              aria-label="Guild domains"
              className="flex flex-row flex-wrap justify-center gap-1 sm:gap-1.5 md:sticky md:top-20 md:flex-col md:flex-nowrap md:justify-start md:gap-2 w-full"
            >
              {MEMBER_TEAMS.map((team) => {
                const isActive = activeTeam === team.id;
                return (
                  <button
                    key={team.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTeam(team.id)}
                    className={`w-auto md:w-full text-center md:text-left whitespace-nowrap min-h-[30px] md:min-h-[44px] px-2.5 md:px-4 py-1 md:py-2 rounded-lg font-[family-name:var(--font-medieval)] text-[11px] sm:text-xs md:text-sm tracking-[0.05em] md:tracking-[0.08em] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a460] ${
                      isActive
                        ? 'bg-[#deb874] text-[#331310] border border-[#ffe1a1] shadow-[0_2px_12px_#17050688]'
                        : 'bg-[#341116] text-[#f6dfb8] border border-[#b88a4e]/70 hover:bg-[#602328] hover:border-[#ecc977]'
                    }`}
                  >
                    {team.label}
                  </button>
                );
              })}
            </div>

            {/* Selected Domain Members (3 cards per row on phone and desktop, preserving exact order) */}
            <div
              key={activeTeam}
              role="tabpanel"
              aria-label={`${MEMBER_TEAMS.find((t) => t.id === activeTeam)?.label ?? ''} members`}
              className="w-full max-w-[760px] mx-auto md:mx-0 grid grid-cols-3 gap-2 sm:gap-3.5 md:gap-4 items-stretch animate-gentle-fade"
            >
              {visibleMembers.map((member, index) => (
                <MemberCard key={member.id} member={member} index={index} />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default memo(MeetOurMembersSection);
