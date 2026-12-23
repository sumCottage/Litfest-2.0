// The photograph ends at the waist. Blend the linen into a drawn lap at the
// same scale, with the seat at y=423 on the parchment edge.
export default function SeatedDobby({ className }: { className: string }) {
  return (
    <svg viewBox="26 14 312 604" className={className} aria-hidden="true">
      <defs>
        <clipPath id="dobby-profile">
          <path d="M85 81Q85 51 106 44Q144 24 180 31Q209 16 245 30Q284 43 296 91Q313 104 317 117L326 150Q329 172 309 187Q302 165 284 170Q271 175 257 159L224 181L245 186Q260 178 275 204Q282 225 275 264L286 265L302 281L313 301L299 307L292 324L275 348L263 395L235 410H82L83 346Q40 357 44 334Q43 315 57 300L85 240Q92 193 116 180L102 179L100 163L139 160L150 146L167 149L157 111Q126 109 118 88Q108 73 85 81Z" />
        </clipPath>
        <linearGradient id="dobby-fade" x2="0" y2="1">
          <stop offset=".81" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id="dobby-blend">
          <rect width="367" height="410" fill="url(#dobby-fade)" />
        </mask>
        <linearGradient id="dobby-cloth">
          <stop stopColor="#281910" /><stop offset=".1" stopColor="#644832" />
          <stop offset=".24" stopColor="#927559" /><stop offset=".31" stopColor="#59402c" />
          <stop offset=".39" stopColor="#786045" /><stop offset=".6" stopColor="#423022" />
          <stop offset=".78" stopColor="#725840" /><stop offset=".95" stopColor="#362316" />
          <stop offset="1" stopColor="#1d110b" />
        </linearGradient>
        <radialGradient id="dobby-knee" cx=".36" cy=".21" r=".83">
          <stop stopColor="#ac8e69" /><stop offset=".35" stopColor="#765639" />
          <stop offset=".67" stopColor="#523925" /><stop offset="1" stopColor="#211512" />
        </radialGradient>
        <linearGradient id="dobby-skin">
          <stop stopColor="#482116" /><stop offset=".19" stopColor="#9d5f43" />
          <stop offset=".38" stopColor="#814632" /><stop offset=".63" stopColor="#512519" />
          <stop offset=".88" stopColor="#341615" /><stop offset="1" stopColor="#673b33" />
        </linearGradient>
        <linearGradient id="dobby-knit">
          <stop stopColor="#271e17" /><stop offset=".24" stopColor="#8c745a" />
          <stop offset=".43" stopColor="#63533d" /><stop offset=".76" stopColor="#30271d" />
          <stop offset="1" stopColor="#16120e" />
        </linearGradient>
        <filter id="dobby-grain" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" result="noise" />
          <feColorMatrix in="noise" type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.17" />
          </feComponentTransfer>
          <feComposite in2="SourceGraphic" operator="in" result="grain" />
          <feBlend in="grain" in2="SourceGraphic" mode="soft-light" />
        </filter>
        <g id="dobby-leg">
          <path fill="url(#dobby-skin)" d="M100 407Q91 433 102 455Q116 482 116 522L141 522Q133 485 143 451Q154 426 142 406Z" />
          <path fill="#2a100c" opacity=".64" d="M100 408L143 401L143 445Q126 431 102 450Z" />
          <path fill="url(#dobby-knit)" d="M107 491L117 486Q130 491 145 484Q150 488 147 502L143 507L149 518L144 526Q142 544 150 563Q154 572 143 582C121 590 84 618 66 598Q54 580 86 568Q115 553 116 529L111 521L112 508Q104 502 107 491Z" />
          <path d="M109 495Q131 504 147 491M113 505Q132 513 144 504M116 520L141 515M119 528L140 522M74 578Q88 575 98 590" stroke="#ae906d" strokeWidth="3" opacity=".5" fill="none"/>
          <path d="M118 515L143 510M116 525L134 529M112 551L136 559L109 556M93 567L114 574" stroke="#130d09" strokeWidth="4" opacity=".6" fill="none"/>
        </g>
      </defs>
      <g filter="url(#dobby-grain)">
        <use href="#dobby-leg" transform="translate(350 -10) scale(-1 1) rotate(-9 120 419)" />
        <use href="#dobby-leg" transform="rotate(4 120 417)" />
        <path fill="url(#dobby-cloth)" d="M82 321L255 313L252 375L280 414L272 440L233 432L186 446L143 437L83 440Q72 412 82 321Z" />
        <path fill="url(#dobby-knee)" d="M169 405Q190 357 224 352Q266 338 279 399L288 425L272 420L258 431Q216 412 179 432Z"/>
        <path fill="url(#dobby-knee)" d="M73 427Q67 377 104 363Q140 351 166 388L188 445L160 433L136 441Q99 427 72 448Z"/>
        <path fill="#231510" opacity=".68" d="M77 431Q109 403 149 431Q100 417 77 442M149 384L184 423L186 440ZM196 417Q219 392 268 420Q218 407 206 422L185 431Z"/>
        <path fill="#d6b68c" opacity=".38" d="M78 412Q96 377 135 389Q102 387 78 412M197 389Q230 352 258 382Q230 367 197 389"/>
      </g>
      <image href="/assets/webp/dobby-reference.webp" width="367" height="410" clipPath="url(#dobby-profile)" mask="url(#dobby-blend)" />
    </svg>
  );
}
