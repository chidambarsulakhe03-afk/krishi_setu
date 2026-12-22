import React, { useEffect, useState } from 'react';
import { RotateCcw, Sprout } from 'lucide-react';

interface OpeningSplashProps {
  onFinish: () => void;
}

export const OpeningSplash: React.FC<OpeningSplashProps> = ({ onFinish }) => {
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(onFinish, 2800);
    return () => window.clearTimeout(timer);
  }, [onFinish, replayKey]);

  return (
    <div className="opening-splash" role="dialog" aria-label="KrushiSetu welcome animation">
      <div className="opening-actions">
        <button
          type="button"
          className="opening-replay"
          onClick={() => setReplayKey((value) => value + 1)}
          aria-label="Replay welcome animation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay
        </button>
        <button type="button" className="opening-skip" onClick={onFinish}>
          Skip
        </button>
      </div>

      <svg key={`scenery-${replayKey}`} className="opening-scenery" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="openingSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff4c7" />
            <stop offset="55%" stopColor="#fde6a6" />
            <stop offset="100%" stopColor="#f7c978" />
          </linearGradient>
          <linearGradient id="openingField" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#86ad55" />
            <stop offset="100%" stopColor="#315f38" />
          </linearGradient>
          <linearGradient id="tractorBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4b8a3a" />
            <stop offset="100%" stopColor="#1f5a32" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#openingSky)" />
        <circle cx="1180" cy="165" r="58" fill="#fff7d1" opacity=".92" />
        <path d="M0 430 C230 335 430 375 650 430 C890 490 1110 330 1440 405 L1440 560 L0 560Z" fill="#647f3e" />
        <path d="M0 510 C260 445 510 500 720 470 C980 430 1190 500 1440 450 L1440 900 L0 900Z" fill="url(#openingField)" />
        <path d="M0 720 C330 650 620 690 870 720 C1080 748 1260 705 1440 680 L1440 900 L0 900Z" fill="#b58a4c" />
        <path d="M0 795 C300 735 630 770 890 792 C1110 812 1280 780 1440 742" fill="none" stroke="#80643b" strokeWidth="18" opacity=".35" />
        <g className="opening-furrow" fill="#5b3d26" opacity=".75">
          <ellipse cx="350" cy="720" rx="170" ry="10" />
          <ellipse cx="620" cy="720" rx="160" ry="10" />
          <ellipse cx="890" cy="720" rx="150" ry="10" />
        </g>

        <g className="opening-tractor" transform="translate(-300 560)">
          <g className="opening-engine-bounce">
            <path d="M235 118h170l42 62H194z" fill="url(#tractorBody)" />
            <rect x="306" y="42" width="68" height="88" rx="8" fill="#244d2d" />
            <rect x="318" y="52" width="44" height="48" rx="4" fill="#d7e6dd" />
            <path d="M220 180h300v44H205z" fill="#173e27" />
            <rect x="350" y="72" width="18" height="105" fill="#4a3824" />
            <path d="M368 76l24-24h20" fill="none" stroke="#5a4a37" strokeWidth="10" strokeLinecap="round" />
            <circle cx="500" cy="224" r="76" fill="#263229" />
            <circle cx="500" cy="224" r="48" fill="#4a4f48" />
            <circle cx="500" cy="224" r="10" fill="#c3ad72" />
            <g className="opening-wheel" style={{ transformOrigin: '500px 224px' }}>
              <path d="M500 176v96M452 224h96M466 190l68 68M534 190l-68 68" stroke="#8c927b" strokeWidth="8" />
            </g>
            <circle cx="210" cy="236" r="50" fill="#263229" />
            <circle cx="210" cy="236" r="31" fill="#5c6356" />
            <circle cx="210" cy="236" r="8" fill="#c3ad72" />
            <g className="opening-wheel" style={{ transformOrigin: '210px 236px' }}>
              <path d="M210 205v62M179 236h62M188 214l44 44M232 214l-44 44" stroke="#939783" strokeWidth="6" />
            </g>
            <rect x="430" y="102" width="66" height="52" rx="6" fill="#79a85a" />
            <rect x="438" y="110" width="50" height="36" rx="4" fill="#bfe2e5" />
            <circle cx="465" cy="168" r="9" fill="#f7dd88" />
          </g>
        </g>

        <g className="opening-puffs" fill="#e8e4d4" opacity=".7">
          <circle cx="70" cy="635" r="10" />
          <circle cx="48" cy="624" r="7" />
          <circle cx="28" cy="618" r="5" />
        </g>

        <g fill="#dce7aa" opacity=".9">
          <path d="M120 760q12-48 24 0M120 760h24M280 745q10-42 20 0M280 745h20M1080 730q12-46 24 0M1080 730h24M1280 710q10-40 20 0M1280 710h20" stroke="#dce7aa" strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>

      <div key={`brand-${replayKey}`} className="opening-brand">
        <div className="opening-logo">
          <Sprout className="w-8 h-8" />
        </div>
        <h1>KrushiSetu</h1>
        <p>Growing together. Trading fairly.</p>
      </div>
    </div>
  );
};
