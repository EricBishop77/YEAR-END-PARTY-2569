import React from 'react';
import {
  Camera,
  ChefHat,
  Crown,
  Guitar,
  HardHat,
  Microscope,
  Palette,
  Plane,
  Shield,
  Stethoscope,
  Swords,
  Wrench,
  Zap,
} from 'lucide-react';
import { DreamCharacter } from './DreamCharacters';

// Props of each dream job, kept near the edges where the cards do not cover them.
const PROPS = [
  { Icon: Shield, at: 'left-[2%] top-[20%]', tilt: -12, color: '#FFC83D' },
  { Icon: Stethoscope, at: 'right-[2%] top-[17%]', tilt: 14, color: '#2BC4F3' },
  { Icon: ChefHat, at: 'left-[1%] top-[44%]', tilt: 10, color: '#FFFFFF' },
  { Icon: Guitar, at: 'right-[1%] top-[40%]', tilt: -10, color: '#FF6B8A' },
  { Icon: Plane, at: 'left-[2%] top-[66%]', tilt: -8, color: '#2BC4F3' },
  { Icon: Palette, at: 'right-[2%] top-[63%]', tilt: 12, color: '#FFC83D' },
  { Icon: Crown, at: 'left-[14%] top-[84%]', tilt: -10, color: '#FFC83D' },
  { Icon: HardHat, at: 'right-[14%] top-[86%]', tilt: 8, color: '#FF9A3D' },
  { Icon: Zap, at: 'left-[27%] top-[72%]', tilt: 12, color: '#A8E038' },
  { Icon: Camera, at: 'right-[27%] top-[74%]', tilt: -10, color: '#FFFFFF' },
  { Icon: Wrench, at: 'left-[18%] top-[52%]', tilt: 18, color: '#D4B08C' },
  { Icon: Microscope, at: 'right-[19%] top-[54%]', tilt: -8, color: '#2BC4F3' },
  { Icon: Swords, at: 'left-[47%] top-[90%]', tilt: 0, color: '#FF6B8A' },
];

const FAR = 'M0 120V62h50V40h46v32h38V24h14V12h22v12h14v52h46V50h60v30h34V34h52v40h42V56l26-18 26 18v24h44V28h48v46h40V48h56v26h36V20h12V8h20v12h12v56h50V44h54v34h40V58h60v20h46V36h50v40h44V54h70v66z';
const NEAR = 'M0 120V88h70V70h54v24h62V78h40V62h44v34h76V80h58v18h50V66h62v28h70V82h48v14h64V72h52v24h72V84h58v12h50V68h60v26h66V80h54v16h70V74h60v46z';

export const DreamBackdrop: React.FC<{ className?: string; withCast?: boolean }> = ({
  className = 'z-0',
  withCast = false,
}) => (
  <div
    className={`dream-backdrop pointer-events-none fixed inset-0 overflow-hidden ${className}`}
    aria-hidden="true"
  >
    <div className="dream-rays absolute inset-0" />
    <div className="dream-dots absolute inset-0" />

    {PROPS.map(({ Icon, at, tilt, color }, i) => (
      <Icon
        key={i}
        className={`absolute hidden h-12 w-12 opacity-30 ${at} ${withCast && i > 5 ? '' : 'lg:block'}`}
        style={{ color, transform: `rotate(${tilt}deg)` }}
        strokeWidth={1.6}
      />
    ))}

    <svg
      viewBox="0 0 1200 120"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 h-[22vh] w-full"
    >
      <path d={FAR} fill="#5A2378" opacity="0.75" />
      <path d={NEAR} fill="#2A1258" />
    </svg>

    {withCast && (
      <>
        <div className="absolute bottom-0 left-[1vw] hidden w-[22vw] items-end lg:flex">
          <DreamCharacter id="doctor" className="dream-bob w-1/3" />
          <DreamCharacter id="hero" className="dream-bob w-1/3" />
          <DreamCharacter id="chef" className="dream-bob w-1/3" />
        </div>
        <div className="absolute right-[1vw] bottom-0 hidden w-[22vw] items-end lg:flex">
          <DreamCharacter id="firefighter" className="dream-bob w-1/3" />
          <DreamCharacter id="heroine" className="dream-bob w-1/3" />
          <DreamCharacter id="pilot" className="dream-bob w-1/3" />
        </div>
      </>
    )}
  </div>
);
