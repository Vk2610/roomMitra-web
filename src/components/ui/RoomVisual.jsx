import React from 'react';

export function RoomPhotoVisual({ photo }) {
  if (photo && photo.url) {
    return (
      <img
        src={photo.url}
        alt={photo.label || 'Photo'}
        className="w-full h-full object-cover photo-grayscale block"
      />
    );
  }

  const kind = (photo && photo.kind) || 'room';

  if (kind === 'thali') {
    return (
      <svg viewBox="0 0 240 150" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="240" height="150" fill="#E4E4E7" />
        <circle cx="120" cy="75" r="56" fill="#FAFAFA" stroke="#71717A" strokeWidth="2.2" />
        <circle cx="94" cy="48" r="13" fill="#D4D4D8" stroke="#52525B" strokeWidth="1.5" />
        <circle cx="122" cy="44" r="13" fill="#D4D4D8" stroke="#52525B" strokeWidth="1.5" />
        <circle cx="149" cy="52" r="13" fill="#D4D4D8" stroke="#52525B" strokeWidth="1.5" />
        <circle cx="96" cy="90" r="21" fill="#F4F4F5" stroke="#71717A" strokeWidth="1.5" strokeDasharray="3 2" />
        <ellipse cx="142" cy="92" rx="18" ry="13" fill="#E4E4E7" stroke="#71717A" strokeWidth="1.5" />
      </svg>
    );
  }

  if (kind === 'tiffin') {
    return (
      <svg viewBox="0 0 240 150" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="240" height="150" fill="#E4E4E7" />
        <path d="M98 34 C98 20 142 20 142 34" fill="none" stroke="#3F3F46" strokeWidth="3" strokeLinecap="round" />
        <rect x="82" y="34" width="76" height="28" rx="6" fill="#FAFAFA" stroke="#52525B" strokeWidth="1.8" />
        <rect x="82" y="65" width="76" height="28" rx="6" fill="#F4F4F5" stroke="#52525B" strokeWidth="1.8" />
        <rect x="82" y="96" width="76" height="28" rx="6" fill="#E4E4E7" stroke="#52525B" strokeWidth="1.8" />
        <path d="M76 34 V120 M164 34 V120" stroke="#71717A" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'curry') {
    return (
      <svg viewBox="0 0 240 150" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="240" height="150" fill="#D4D4D8" />
        <circle cx="88" cy="78" r="34" fill="#F4F4F5" stroke="#52525B" strokeWidth="2" />
        <circle cx="88" cy="78" r="24" fill="#71717A" />
        <circle cx="80" cy="72" r="4" fill="#E4E4E7" />
        <circle cx="96" cy="82" r="5" fill="#E4E4E7" />
        <circle cx="158" cy="78" r="32" fill="#FAFAFA" stroke="#71717A" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="158" cy="78" r="20" fill="none" stroke="#A1A1AA" strokeWidth="1.2" />
      </svg>
    );
  }

  if (kind === 'pg-beds') {
    return (
      <svg viewBox="0 0 240 150" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="240" height="150" fill="#E4E4E7" />
        <rect x="76" y="18" width="88" height="36" rx="5" fill="#FAFAFA" stroke="#A1A1AA" strokeWidth="1.5" />
        <line x1="120" y1="18" x2="120" y2="54" stroke="#A1A1AA" strokeWidth="1.5" />
        <rect x="20" y="76" width="90" height="48" rx="8" fill="#D4D4D8" stroke="#52525B" strokeWidth="1.6" />
        <rect x="28" y="84" width="28" height="14" rx="4" fill="#FAFAFA" stroke="#71717A" strokeWidth="1.2" />
        <rect x="130" y="76" width="90" height="48" rx="8" fill="#D4D4D8" stroke="#52525B" strokeWidth="1.6" />
        <rect x="138" y="84" width="28" height="14" rx="4" fill="#FAFAFA" stroke="#71717A" strokeWidth="1.2" />
      </svg>
    );
  }

  if (kind === 'bath') {
    return (
      <svg viewBox="0 0 240 150" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="240" height="150" fill="#D4D4D8" />
        <rect x="92" y="20" width="56" height="62" rx="12" fill="#FAFAFA" stroke="#52525B" strokeWidth="1.8" />
        <line x1="104" y1="36" x2="132" y2="28" stroke="#D4D4D8" strokeWidth="2" />
        <rect x="76" y="96" width="88" height="22" rx="8" fill="#F4F4F5" stroke="#52525B" strokeWidth="1.8" />
        <rect x="114" y="118" width="12" height="20" fill="#A1A1AA" />
      </svg>
    );
  }

  if (kind === 'exterior') {
    return (
      <svg viewBox="0 0 240 150" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="240" height="150" fill="#E4E4E7" />
        <rect x="48" y="18" width="144" height="118" rx="8" fill="#D4D4D8" stroke="#52525B" strokeWidth="1.8" />
        <rect x="66" y="34" width="28" height="22" rx="3" fill="#FAFAFA" stroke="#71717A" strokeWidth="1.4" />
        <rect x="106" y="34" width="28" height="22" rx="3" fill="#FAFAFA" stroke="#71717A" strokeWidth="1.4" />
        <rect x="146" y="34" width="28" height="22" rx="3" fill="#FAFAFA" stroke="#71717A" strokeWidth="1.4" />
        <rect x="66" y="70" width="108" height="20" rx="4" fill="#F4F4F5" stroke="#71717A" strokeWidth="1.4" />
        <rect x="106" y="102" width="28" height="34" rx="3" fill="#52525B" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 150" className="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="240" height="150" fill="#E4E4E7" />
      <rect x="26" y="20" width="44" height="62" rx="5" fill="#D4D4D8" stroke="#71717A" strokeWidth="1.5" />
      <rect x="134" y="22" width="76" height="44" rx="5" fill="#FAFAFA" stroke="#A1A1AA" strokeWidth="1.5" />
      <line x1="172" y1="22" x2="172" y2="66" stroke="#A1A1AA" strokeWidth="1.5" />
      <rect x="44" y="88" width="152" height="46" rx="10" fill="#D4D4D8" stroke="#52525B" strokeWidth="1.8" />
      <rect x="58" y="96" width="38" height="16" rx="5" fill="#FAFAFA" stroke="#71717A" strokeWidth="1.3" />
      <rect x="104" y="96" width="38" height="16" rx="5" fill="#FAFAFA" stroke="#71717A" strokeWidth="1.3" />
    </svg>
  );
}

export function AnimatedLogoSlot({ size = 'md' }) {
  const dim = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10';
  const svgDim = size === 'sm' ? 21 : 23;
  return (
    <div
      className={`${dim} rounded-[10px] border border-dashed border-gray-400 bg-white/80 flex items-center justify-center shrink-0`}
      title="RoomMitra Logo"
    >
      <svg
        width={svgDim}
        height={svgDim}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#18181B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          className="logo-draw-path"
          d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z"
        />
      </svg>
    </div>
  );
}

export function MiniMapThumb({ city, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${city} map`}
      className="relative w-[112px] h-[112px] sm:w-[126px] sm:h-[126px] rounded-[18px] bg-gray-200 border border-gray-300 overflow-hidden shrink-0 active:scale-95 transition-transform"
    >
      <svg viewBox="0 0 108 108" className="w-full h-full block">
        <rect width="108" height="108" fill="#E4E4E7" />
        <path d="M0 34 H108 M0 74 H108 M36 0 V108 M76 0 V108" stroke="#FAFAFA" strokeWidth="5" />
        <circle
          cx="54"
          cy="54"
          r="30"
          fill="rgba(24,24,27,0.06)"
          stroke="#71717A"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <circle cx="28" cy="30" r="4" fill="#52525B" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="80" cy="36" r="4" fill="#52525B" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="72" cy="78" r="4" fill="#52525B" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="54" cy="54" r="6" fill="#18181B" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
      <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded bg-white/95 border border-gray-300 text-[11px] font-semibold text-gray-800">
        {city}
      </span>
    </button>
  );
}
