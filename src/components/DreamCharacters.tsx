import React from 'react';

/** Original "dream character" figures, drawn on a shared 80×120 body. */
export type DreamCharacterId =
  | 'hero'
  | 'doctor'
  | 'chef'
  | 'firefighter'
  | 'pilot'
  | 'artist'
  | 'heroine'
  | 'princess'
  | 'wizard'
  | 'pirate'
  | 'engineer'
  | 'rocker';

interface Look {
  skin: string;
  hair: string;
  top: string;
  legs: string;
  shoes: string;
  /** Raises the right arm. */
  wave?: boolean;
  /** Replaces legs with a long skirt or robe. */
  robe?: boolean;
  longHair?: boolean;
  behind?: React.ReactNode;
  front: React.ReactNode;
}

const INK = '#1A1038';

const mask = (color: string) => (
  <>
    <path d="M25 31q7-4 15 0q8-4 15 0q0 9-8 9q-4 0-7-4q-3 4-7 4q-8 0-8-9z" fill={color} />
    <circle cx="33.5" cy="35" r="2.6" fill="#fff" />
    <circle cx="46.5" cy="35" r="2.6" fill="#fff" />
    <circle cx="33.8" cy="35.2" r="1.3" fill={INK} />
    <circle cx="46.8" cy="35.2" r="1.3" fill={INK} />
  </>
);

const LOOKS: Record<DreamCharacterId, Look> = {
  hero: {
    skin: '#F2C49B', hair: '#3A2418', top: '#17A79B', legs: '#17A79B', shoes: '#FFC83D', wave: true,
    behind: <path d="M29 52Q10 80 8 106q9-5 15 1q7-6 14 0q8-6 14 0q6-5 11-1Q62 78 51 52z" fill="#FFB020" />,
    front: (
      <>
        {mask('#FFC83D')}
        <path d="M40 72c-9-6-7-13-3-12q2 0 3 3q1-3 3-3c4-1 6 6-3 12z" fill="#FFF3C4" />
        <rect x="28" y="78" width="24" height="5" rx="2" fill="#FFC83D" />
      </>
    ),
  },
  heroine: {
    skin: '#C98D62', hair: '#2A1710', top: '#8B4DFF', legs: '#5B2BC4', shoes: '#FF6B8A', longHair: true,
    behind: <path d="M29 52Q8 76 12 104q8-6 14 0q7-6 14 0q7-6 14 0q6-6 14 0Q72 76 51 52z" fill="#FF6B8A" />,
    front: (
      <>
        {mask('#FF6B8A')}
        <path d="M40 58l6 6-6 8-6-8z" fill="#FFC83D" />
        <rect x="28" y="78" width="24" height="5" rx="2" fill="#FF6B8A" />
      </>
    ),
  },
  doctor: {
    skin: '#F6D0AE', hair: '#1F1A2E', top: '#FFFFFF', legs: '#2BA8D8', shoes: '#F4F4FA',
    front: (
      <>
        <path d="M28 80h24v10H42l-2-6-2 6H28z" fill="#fff" />
        <path d="M35 51l5 12 5-12z" fill="#2BC4F3" />
        <path d="M33 51q-3 16 6 17m8-17q2 10-1 15" fill="none" stroke="#33405C" strokeWidth="2" strokeLinecap="round" />
        <circle cx="46" cy="69" r="3" fill="#33405C" />
        <path d="M25 27q15-7 30 0" fill="none" stroke="#C7D3E8" strokeWidth="3" />
        <circle cx="40" cy="23" r="5" fill="#E9F1FF" stroke="#8FA3C8" strokeWidth="1.5" />
      </>
    ),
  },
  chef: {
    skin: '#E9B58A', hair: '#5A3418', top: '#FFFFFF', legs: '#3B3F63', shoes: '#20223C', wave: true,
    front: (
      <>
        <path d="M27 24q-8-3-5-10q3-6 9-4q9-9 18 0q7-2 9 4q3 7-5 10v5H27z" fill="#fff" stroke="#DAD6EA" strokeWidth="1" />
        <path d="M33 51h14l-7 8z" fill="#FF4D5A" />
        <g fill={INK}><circle cx="37" cy="65" r="1.4" /><circle cx="43" cy="65" r="1.4" /><circle cx="37" cy="72" r="1.4" /><circle cx="43" cy="72" r="1.4" /></g>
        <path d="M64 41V24" stroke="#A9723F" strokeWidth="3" strokeLinecap="round" />
        <rect x="59" y="9" width="10" height="16" rx="3" fill="#C9D1E6" />
      </>
    ),
  },
  firefighter: {
    skin: '#D9A074', hair: '#2B1A12', top: '#E0402F', legs: '#33294F', shoes: '#15102B',
    front: (
      <>
        <path d="M20 29q20-6 40 0l-4-5q-1-14-16-14T24 24z" fill="#E0402F" />
        <path d="M35 13h10v9l-5 4-5-4z" fill="#FFC83D" />
        <path d="M27 70h26" stroke="#FFE36B" strokeWidth="5" />
        <path d="M40 51v32" stroke="#FFE36B" strokeWidth="2" />
        <path d="M29 98h9m4 0h9" stroke="#FFE36B" strokeWidth="3" />
      </>
    ),
  },
  pilot: {
    skin: '#F2C49B', hair: '#3A2418', top: '#24407F', legs: '#1C3163', shoes: '#10182F',
    front: (
      <>
        <path d="M22 24q0-12 18-12t18 12l-4 3H26z" fill="#24407F" />
        <path d="M25 27q15-5 30 0l-3 4q-12-4-24 0z" fill="#10182F" />
        <path d="M33 20h14l-7 4z" fill="#FFC83D" />
        <path d="M35 51l5 6 5-6z" fill="#fff" />
        <path d="M38 57h4l1 12-3 4-3-4z" fill="#FFC83D" />
        <path d="M44 63h7" stroke="#FFC83D" strokeWidth="2.5" />
        <path d="M23 53h6m22 0h6" stroke="#FFC83D" strokeWidth="2" />
      </>
    ),
  },
  artist: {
    skin: '#F6D0AE', hair: '#B5532A', top: '#F5EEDC', legs: '#3D6FB6', shoes: '#7A3E22', longHair: true, wave: true,
    front: (
      <>
        <path d="M21 25q-2-13 20-14q20 1 17 11q-14-3-37 3z" fill="#FF4D5A" />
        <path d="M41 11q0-4 3-5" stroke="#FF4D5A" strokeWidth="3" strokeLinecap="round" />
        <path d="M27 60h26m-26 8h26m-26 8h26" stroke="#3D6FB6" strokeWidth="2.5" />
        <path d="M64 42l3-20" stroke="#A9723F" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M65 22l3-9 2 9z" fill="#2BC4F3" />
        <ellipse cx="17" cy="78" rx="12" ry="9" fill="#D9A86C" />
        <circle cx="11" cy="77" r="2.3" fill="#FF4D5A" /><circle cx="16" cy="73" r="2.3" fill="#FFC83D" /><circle cx="22" cy="75" r="2.3" fill="#2BC4F3" /><circle cx="14" cy="82" r="2.3" fill="#7BC92E" />
      </>
    ),
  },
  princess: {
    skin: '#F6D0AE', hair: '#6B3A1E', top: '#FF8FB8', legs: '#FF8FB8', shoes: '#fff', robe: true, longHair: true,
    front: (
      <>
        <path d="M28 23l-2-13 8 6 6-9 6 9 8-6-2 13z" fill="#FFC83D" />
        <circle cx="40" cy="18" r="2" fill="#FF4D5A" />
        <path d="M17 104q6-7 12 0q5-7 11 0q6-7 11 0q6-7 12 0l1 6H16z" fill="#FFD3E3" />
        <path d="M29 80h22" stroke="#FFC83D" strokeWidth="3" />
      </>
    ),
  },
  wizard: {
    skin: '#E9B58A', hair: '#EDE8FA', top: '#5140C9', legs: '#5140C9', shoes: '#2A1E70', robe: true,
    behind: <path d="M66 112V40" stroke="#A9723F" strokeWidth="3.5" strokeLinecap="round" />,
    front: (
      <>
        <path d="M27 41q13 6 26 0q-1 25-13 29q-12-4-13-29z" fill="#EDE8FA" />
        <path d="M36 43q4 3 8 0" stroke="#A66" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M17 28q23-8 46 0L46 3q-5-3-8 2z" fill="#5140C9" />
        <path d="M25 24q15-5 31 0" stroke="#FFC83D" strokeWidth="3.5" fill="none" />
        <circle cx="66" cy="35" r="6" fill="#2BC4F3" /><circle cx="64" cy="33" r="2" fill="#fff" />
        <path d="M27 81h26" stroke="#FFC83D" strokeWidth="3" />
      </>
    ),
  },
  pirate: {
    skin: '#D9A074', hair: '#1F1A2E', top: '#F4F0E4', legs: '#4B2E63', shoes: '#1B1230',
    front: (
      <>
        <path d="M16 27Q22 8 40 10Q58 8 64 27Q40 17 16 27z" fill="#231942" />
        <path d="M21 23q19-9 38 0" stroke="#FFC83D" strokeWidth="2" fill="none" />
        <path d="M25 29l30 7" stroke={INK} strokeWidth="1.6" />
        <ellipse cx="46.5" cy="35" rx="4.4" ry="4" fill={INK} />
        <path d="M27 52h9v31h-9zm17 0h9v31h-9z" fill="#C8323F" />
        <path d="M28 78h24" stroke="#FFC83D" strokeWidth="4" />
      </>
    ),
  },
  engineer: {
    skin: '#C98D62', hair: '#2A1710', top: '#4A78C8', legs: '#33507F', shoes: '#8A5A2B', wave: true,
    front: (
      <>
        <path d="M22 27q0-17 18-17t18 17z" fill="#FFC83D" />
        <path d="M19 28h42" stroke="#F0A81C" strokeWidth="4" strokeLinecap="round" />
        <path d="M37 10h6v15h-6z" fill="#F0A81C" />
        <path d="M27 52h8v31h-8zm18 0h8v31h-8z" fill="#FF8A2B" />
        <path d="M27 70h8m10 0h8" stroke="#FFF3A0" strokeWidth="3" />
        <path d="M64 42V24" stroke="#B9C2DA" strokeWidth="4" strokeLinecap="round" />
        <path d="M58 13v7q6 6 12 0v-7l-4 4h-4z" fill="#B9C2DA" />
      </>
    ),
  },
  rocker: {
    skin: '#F2C49B', hair: '#FF4D8D', top: '#2A2342', legs: '#1D1833', shoes: '#FF4D5A',
    front: (
      <>
        <path d="M24 29l-3-13 8 4 2-12 9 9 8-10 3 12 8-3-3 13q-16-8-32 0z" fill="#FF4D8D" />
        <path d="M27 32h12v5q-6 4-12 0zm14 0h12v5q-6 4-12 0z" fill={INK} />
        <path d="M36 77L66 55" stroke="#A9723F" strokeWidth="4" strokeLinecap="round" />
        <path d="M22 78q3-10 11-6q3 2 7 0q5 5 0 10q-3 3-3 7q-8 6-14 0q-4-5-1-11z" fill="#FFC83D" />
        <circle cx="32" cy="82" r="3" fill={INK} />
      </>
    ),
  },
};

export const DreamCharacter: React.FC<{ id: DreamCharacterId; className?: string }> = ({
  id,
  className,
}) => {
  const c = LOOKS[id];
  return (
    <svg viewBox="0 0 80 120" className={className} aria-hidden="true">
      {c.behind}
      {c.longHair && <path d="M23 34Q22 17 40 17T57 34l3 24H20z" fill={c.hair} />}
      {c.robe ? (
        <path d="M30 78h20l14 34H16z" fill={c.legs} />
      ) : (
        <>
          <path d="M29 80h10v32H29zM41 80h10v32H41z" fill={c.legs} />
          <path d="M26 112q0-6 7-6h6v11H26zM54 112q0-6-7-6h-6v11h13z" fill={c.shoes} />
        </>
      )}
      <path d="M30 56L19 74" stroke={c.top} strokeWidth="8" strokeLinecap="round" />
      <circle cx="18" cy="76" r="4.4" fill={c.skin} />
      <path d={c.wave ? 'M50 56L62 46' : 'M50 56L61 74'} stroke={c.top} strokeWidth="8" strokeLinecap="round" />
      <circle cx={c.wave ? 64 : 62} cy={c.wave ? 42 : 76} r="4.4" fill={c.skin} />
      <rect x="27" y="50" width="26" height="33" rx="6" fill={c.top} />
      <circle cx="40" cy="35" r="16" fill={c.skin} />
      <path d="M24 34Q22 17 40 17T56 34Q52 26 40 26T24 34z" fill={c.hair} />
      <circle cx="34" cy="36" r="1.9" fill={INK} />
      <circle cx="46" cy="36" r="1.9" fill={INK} />
      <path d="M35.5 42q4.5 4 9 0" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {c.front}
    </svg>
  );
};

export const DREAM_CAST: DreamCharacterId[] = [
  'hero', 'doctor', 'chef', 'firefighter', 'princess', 'engineer',
  'heroine', 'pilot', 'artist', 'wizard', 'rocker', 'pirate',
];

export const DREAM_NAMES: Record<DreamCharacterId, { th: string; en: string }> = {
  hero: { th: 'ซูเปอร์ฮีโร่', en: 'Superhero' },
  heroine: { th: 'ซูเปอร์ฮีโร่สาว', en: 'Superheroine' },
  doctor: { th: 'คุณหมอ', en: 'Doctor' },
  chef: { th: 'เชฟ', en: 'Chef' },
  firefighter: { th: 'นักดับเพลิง', en: 'Firefighter' },
  pilot: { th: 'นักบิน', en: 'Pilot' },
  artist: { th: 'ศิลปิน', en: 'Artist' },
  princess: { th: 'เจ้าหญิง', en: 'Princess' },
  wizard: { th: 'พ่อมด', en: 'Wizard' },
  pirate: { th: 'โจรสลัด', en: 'Pirate' },
  engineer: { th: 'วิศวกร', en: 'Engineer' },
  rocker: { th: 'ร็อกสตาร์', en: 'Rock Star' },
};

/** Characters standing on the top edge of whatever follows; phones show the first six. */
export const DreamLineup: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => (
  <div
    className={`pointer-events-none flex items-end justify-between px-6 ${className}`}
    aria-hidden="true"
  >
    {(compact ? DREAM_CAST.slice(0, 6) : DREAM_CAST).map((id, i) => (
      <DreamCharacter
        key={id}
        id={id}
        className={`dream-bob w-[13%] max-w-[72px] ${
          compact ? '' : i >= 6 ? 'hidden sm:block sm:w-[7.4%]' : 'sm:w-[7.4%]'
        }`}
      />
    ))}
  </div>
);
