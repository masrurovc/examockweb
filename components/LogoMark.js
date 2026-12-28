import { useId } from 'react';

/**
 * ExaMock belgisi. Ilova qilingan logotip asosida vektor ko'rinish.
 * Kichik o'lchamlarda ham aniq ko'rinish uchun inline SVG ishlatiladi.
 */
export default function LogoMark({ size = 44, className = '', title = 'ExaMock logotipi' }) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const g = (name) => `${name}-${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1000 1000"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={g('cap')} x1="490" y1="150" x2="530" y2="460" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6B3BE8" />
          <stop offset="0.5" stopColor="#4B1FC4" />
          <stop offset="1" stopColor="#2A0E73" />
        </linearGradient>
        <linearGradient id={g('band')} x1="500" y1="360" x2="500" y2="470" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3A179B" />
          <stop offset="1" stopColor="#1D0B52" />
        </linearGradient>
        <linearGradient id={g('paper')} x1="420" y1="390" x2="610" y2="800" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#F5F1FF" />
          <stop offset="1" stopColor="#D8CCFF" />
        </linearGradient>
        <linearGradient id={g('check')} x1="608" y1="545" x2="760" y2="690" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4B1FC4" />
          <stop offset="1" stopColor="#2B1080" />
        </linearGradient>
        <linearGradient id={g('pageL')} x1="130" y1="700" x2="480" y2="900" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E6DEFF" />
        </linearGradient>
        <linearGradient id={g('pageR')} x1="880" y1="700" x2="520" y2="900" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E2D9FF" />
        </linearGradient>
        <linearGradient id={g('cover')} x1="100" y1="820" x2="850" y2="960" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2A0F78" />
          <stop offset="0.5" stopColor="#4B1FC4" />
          <stop offset="1" stopColor="#38159E" />
        </linearGradient>
        <linearGradient id={g('swoosh')} x1="220" y1="930" x2="860" y2="620" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3A16A8" />
          <stop offset="0.45" stopColor="#C8B4FF" />
          <stop offset="0.75" stopColor="#F3EEFF" />
          <stop offset="1" stopColor="#8A62F0" />
        </linearGradient>
        <linearGradient id={g('tassel')} x1="770" y1="270" x2="800" y2="470" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D9CCFF" />
          <stop offset="0.55" stopColor="#A98BFF" />
          <stop offset="1" stopColor="#7B4DEB" />
        </linearGradient>
        <filter id={g('shadow')} x="180" y="300" width="600" height="550" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="14" stdDeviation="18" floodColor="#21104D" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* Qo'ng'iroq ipi */}
      <path d="M786 300 C 778 352 774 400 778 440" stroke={`url(#${g('tassel')})`} strokeWidth="15" strokeLinecap="round" />

      {/* Qalpog'ning bosh qismi */}
      <path d="M286 382 C 390 350 610 350 714 382 L 726 472 C 632 430 368 430 274 472 Z" fill={`url(#${g('band')})`} />
      <path d="M300 384 C 400 356 600 356 700 384" stroke="#7B55F2" strokeWidth="8" strokeLinecap="round" opacity="0.65" />

      {/* Qalpoq usti */}
      <path
        d="M496 124 C 512 118 534 122 552 130 L 884 262 C 908 272 908 294 884 304 L 540 442 C 516 452 488 452 464 442 L 124 306 C 100 296 100 274 124 264 L 452 128 C 466 122 482 122 496 124 Z"
        fill={`url(#${g('cap')})`}
      />
      <path d="M172 276 L 476 152 C 492 146 510 146 526 152 L 650 200" stroke="#9A78FF" strokeWidth="9" strokeLinecap="round" opacity="0.6" />
      <path d="M162 292 L 478 422 C 494 428 508 428 522 423 L 862 286" stroke="#1B0A4C" strokeWidth="10" strokeLinecap="round" opacity="0.45" />

      {/* Tassel tugun va popugi */}
      <circle cx="779" cy="440" r="19" fill={`url(#${g('tassel')})`} />
      <path d="M762 462 C 752 498 746 528 748 548 C 766 562 796 562 812 548 C 812 522 804 490 796 462 Z" fill={`url(#${g('tassel')})`} />
      <path d="M768 474 C 764 504 760 526 762 542" stroke="#F1EBFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />

      {/* Javoblar varag'i */}
      <g transform="rotate(5 505 580)" filter={`url(#${g('shadow')})`}>
        <rect x="300" y="360" width="416" height="440" rx="44" fill={`url(#${g('paper')})`} />
        <rect x="300" y="360" width="416" height="440" rx="44" stroke="#FFFFFF" strokeWidth="4" />
        {/* Ro'yxat doirachalari va chiziqlar */}
        <circle cx="368" cy="466" r="27" stroke="#4B1FC4" strokeWidth="11" fill="#FFFFFF" />
        <rect x="422" y="451" width="172" height="30" rx="15" fill="#6750B8" />
        <circle cx="368" cy="548" r="27" fill="#4B1FC4" />
        <path d="M354 548 L 365 559 L 384 536" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="422" y="533" width="142" height="30" rx="15" fill="#6750B8" />
        <circle cx="368" cy="630" r="27" stroke="#4B1FC4" strokeWidth="11" fill="#FFFFFF" />
        <rect x="422" y="615" width="146" height="30" rx="15" fill="#6750B8" />
        {/* Katta tasdiq belgisi */}
        <path d="M596 588 L 640 636 L 724 542" stroke={`url(#${g('check')})`} strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Kitob muqovasi */}
      <path
        d="M78 812 C 190 772 340 808 500 912 C 660 808 810 772 922 812 L 906 892 C 800 864 652 914 500 968 C 348 914 200 864 94 892 Z"
        fill={`url(#${g('cover')})`}
      />
      {/* Kitob sahifalari */}
      <path
        d="M104 776 C 204 710 346 720 500 850 C 654 720 796 710 896 776 C 894 808 880 824 846 828 C 742 808 624 850 500 906 C 376 850 258 808 154 828 C 120 824 106 808 104 776 Z"
        fill={`url(#${g('pageL')})`}
      />
      <path
        d="M500 850 C 654 720 796 710 896 776 C 894 808 880 824 846 828 C 742 808 624 850 500 906 Z"
        fill={`url(#${g('pageR')})`}
      />
      <path d="M500 850 L 500 906" stroke="#B8A5EF" strokeWidth="5" opacity="0.8" />
      <path d="M130 786 C 222 742 348 748 480 840" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity="0.75" />
      <path d="M870 786 C 778 742 652 748 520 840" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity="0.75" />
      <path d="M118 842 C 220 812 352 842 500 936 C 648 842 780 812 882 842" stroke="#160640" strokeWidth="10" opacity="0.35" />

      {/* Swoosh */}
      <path
        d="M244 922 C 172 894 170 960 302 942 C 500 910 716 852 854 720 C 916 658 880 594 806 604"
        stroke={`url(#${g('swoosh')})`}
        strokeWidth="30"
        strokeLinecap="round"
      />
      <path
        d="M244 922 C 172 894 170 960 302 942 C 500 910 716 852 854 720"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}
