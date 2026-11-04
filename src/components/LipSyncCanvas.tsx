import React, { useMemo } from 'react';
import { VisemeType } from '../types';

export interface LipSyncCalibration {
  posX: number; // percentage (default ~49.8%)
  posY: number; // percentage (default ~42.5%)
  scaleX: number; // width multiplier (default 1.0)
  scaleY: number; // height multiplier (default 1.0)
  sensitivity: number; // audio reactivity (default 1.2)
  feather: number; // edge blur px (default 1.2)
  lipColor: string; // hex (default #cf5568)
  glossOpacity: number; // 0 to 1 (default 0.55)
}

interface LipSyncCanvasProps {
  isSpeaking: boolean;
  audioLevel: number;
  viseme: VisemeType;
  mouthOpenRatio: number;
  calibration?: Partial<LipSyncCalibration>;
  showCalibrationGuides?: boolean;
}

export const DEFAULT_LIP_CALIBRATION: LipSyncCalibration = {
  posX: 49.6,
  posY: 42.6,
  scaleX: 1.0,
  scaleY: 1.0,
  sensitivity: 1.2,
  feather: 1.2,
  lipColor: '#cf5366',
  glossOpacity: 0.55,
};

export const LipSyncCanvas: React.FC<LipSyncCanvasProps> = ({
  isSpeaking,
  audioLevel,
  viseme,
  mouthOpenRatio,
  calibration = {},
  showCalibrationGuides = false,
}) => {
  const cal: LipSyncCalibration = { ...DEFAULT_LIP_CALIBRATION, ...calibration };

  // Calculate dynamic mouth geometry based on audio RMS level and active Arabic viseme
  const mouthGeometry = useMemo(() => {
    // Amplified volume with sensitivity
    const vol = Math.min(1.0, Math.max(0.04, audioLevel * cal.sensitivity));

    let height = 4; // base mouth height (rest)
    let width = 48; // base width
    let roundness = 6;
    let teethVisible = false;
    let tongueVisible = false;
    let smileCurve = 3;

    switch (viseme) {
      case 'AA': // أ، آ، ع، ح
        height = 8 + vol * 26;
        width = 46 + vol * 6;
        roundness = 16;
        teethVisible = true;
        tongueVisible = true;
        smileCurve = 2;
        break;
      case 'EE': // ي، إ، س، ش
        height = 6 + vol * 14;
        width = 54 + vol * 10;
        roundness = 8;
        teethVisible = true;
        tongueVisible = false;
        smileCurve = 6;
        break;
      case 'OH': // و، ض، ظ
        height = 10 + vol * 24;
        width = 34 + vol * 6;
        roundness = 18;
        teethVisible = true;
        tongueVisible = false;
        smileCurve = 0;
        break;
      case 'OO': // و ممدودة
        height = 7 + vol * 12;
        width = 24 + vol * 6;
        roundness = 14;
        teethVisible = false;
        tongueVisible = false;
        smileCurve = -1;
        break;
      case 'MM': // م، ب، ف (bilabial closure)
        height = 2;
        width = 44;
        roundness = 2;
        teethVisible = false;
        tongueVisible = false;
        smileCurve = 2;
        break;
      case 'TH': // ث، ذ، ل، ر
        height = 6 + vol * 12;
        width = 46 + vol * 4;
        roundness = 6;
        teethVisible = true;
        tongueVisible = true;
        smileCurve = 3;
        break;
      case 'REST':
      default:
        height = 3.5;
        width = 44;
        roundness = 4;
        teethVisible = false;
        smileCurve = 3;
        break;
    }

    height *= cal.scaleY;
    width *= cal.scaleX;

    return { height, width, roundness, teethVisible, tongueVisible, smileCurve, vol };
  }, [viseme, audioLevel, cal.sensitivity, cal.scaleX, cal.scaleY]);

  // If not speaking and audio is quiet, fade overlay out so original video mouth shows
  const overlayOpacity = isSpeaking && audioLevel > 0.04 ? Math.min(1.0, 0.2 + audioLevel * 1.5) : 0;

  return (
    <div
      className="absolute pointer-events-none transition-opacity duration-150 ease-out flex items-center justify-center z-10"
      style={{
        left: `${cal.posX}%`,
        top: `${cal.posY}%`,
        transform: 'translate(-50%, -50%)',
        opacity: showCalibrationGuides ? 1 : overlayOpacity,
        filter: `drop-shadow(0 1px 3px rgba(0,0,0,0.35)) blur(${showCalibrationGuides ? 0 : cal.feather * 0.15}px)`,
      }}
    >
      <svg
        viewBox="-50 -30 100 60"
        className="w-28 h-20 overflow-visible"
        style={{
          filter: `drop-shadow(0 0 1px ${cal.lipColor}40)`,
        }}
      >
        <defs>
          {/* Subtle skin feathering vignette */}
          <radialGradient id="lipBlendGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#deb2a0" stopOpacity="0.2" />
            <stop offset="70%" stopColor="#deb2a0" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#deb2a0" stopOpacity="0" />
          </radialGradient>

          {/* Lip Velvet Shading Gradient */}
          <linearGradient id="velvetLip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a83244" />
            <stop offset="45%" stopColor={cal.lipColor} />
            <stop offset="100%" stopColor="#d86375" />
          </linearGradient>

          {/* Inner Mouth Shadow */}
          <radialGradient id="innerMouth" cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor="#220609" />
            <stop offset="75%" stopColor="#3d0e14" />
            <stop offset="100%" stopColor="#5e1b24" />
          </radialGradient>

          {/* Teeth gradient with natural enamel lighting */}
          <linearGradient id="teethGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4f4f4" />
            <stop offset="85%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e3dbd7" />
          </linearGradient>
        </defs>

        {/* 1. Surrounding Skin Softening Mask to seamlessly blend over video mouth */}
        <ellipse
          cx="0"
          cy="0"
          rx={mouthGeometry.width * 0.7}
          ry={mouthGeometry.height * 0.9 + 12}
          fill="url(#lipBlendGrad)"
        />

        {/* 2. Inner Oral Cavity */}
        <g>
          <ellipse
            cx="0"
            cy="1"
            rx={mouthGeometry.width * 0.42}
            ry={mouthGeometry.height * 0.45}
            fill="url(#innerMouth)"
            stroke="#451117"
            strokeWidth="0.8"
          />

          {/* 3. Upper Pearly Incisors (Teeth) */}
          {mouthGeometry.teethVisible && (
            <g>
              <path
                d={`M -${mouthGeometry.width * 0.32} -${mouthGeometry.height * 0.15}
                    Q 0 -${mouthGeometry.height * 0.28} ${mouthGeometry.width * 0.32} -${mouthGeometry.height * 0.15}
                    L ${mouthGeometry.width * 0.28} ${Math.min(5, mouthGeometry.height * 0.22)}
                    Q 0 ${Math.min(7, mouthGeometry.height * 0.3)} -${mouthGeometry.width * 0.28} ${Math.min(5, mouthGeometry.height * 0.22)} Z`}
                fill="url(#teethGrad)"
                stroke="#c9b8b0"
                strokeWidth="0.5"
              />
              {/* Subtle teeth vertical line dividers */}
              <line x1="0" y1="-3" x2="0" y2={Math.min(5, mouthGeometry.height * 0.22)} stroke="#ded1cc" strokeWidth="0.4" />
              <line x1="-5" y1="-2" x2="-5" y2={Math.min(4, mouthGeometry.height * 0.18)} stroke="#ded1cc" strokeWidth="0.3" />
              <line x1="5" y1="-2" x2="5" y2={Math.min(4, mouthGeometry.height * 0.18)} stroke="#ded1cc" strokeWidth="0.3" />
            </g>
          )}

          {/* 4. Tongue */}
          {mouthGeometry.tongueVisible && (
            <ellipse
              cx="0"
              cy={mouthGeometry.height * 0.28}
              rx={mouthGeometry.width * 0.26}
              ry={mouthGeometry.height * 0.24}
              fill="#c2505b"
              opacity="0.9"
            />
          )}

          {/* 5. Upper Lip (Cupid's Bow) */}
          <path
            d={`M -${mouthGeometry.width * 0.48} 0
                Q -${mouthGeometry.width * 0.24} -${4 + mouthGeometry.smileCurve * 0.2} -${mouthGeometry.width * 0.08} -${3 + mouthGeometry.smileCurve * 0.15}
                Q 0 -${2 + mouthGeometry.smileCurve * 0.1} ${mouthGeometry.width * 0.08} -${3 + mouthGeometry.smileCurve * 0.15}
                Q ${mouthGeometry.width * 0.24} -${4 + mouthGeometry.smileCurve * 0.2} ${mouthGeometry.width * 0.48} 0
                Q ${mouthGeometry.width * 0.24} 1 0 1
                Q -${mouthGeometry.width * 0.24} 1 -${mouthGeometry.width * 0.48} 0 Z`}
            fill="url(#velvetLip)"
            stroke="#9c2738"
            strokeWidth="0.4"
          />

          {/* 6. Lower Lip (Plump & Glossy) */}
          <path
            d={`M -${mouthGeometry.width * 0.45} 0.5
                Q 0 ${mouthGeometry.height * 0.5 + 4.5} ${mouthGeometry.width * 0.45} 0.5
                Q 0 ${mouthGeometry.height * 0.4 + 1.2} -${mouthGeometry.width * 0.45} 0.5 Z`}
            fill="url(#velvetLip)"
            stroke="#9c2738"
            strokeWidth="0.4"
          />

          {/* 7. Gloss Specular Highlights (Glossy finish) */}
          <ellipse
            cx="0"
            cy={mouthGeometry.height * 0.45 + 1.5}
            rx={mouthGeometry.width * 0.18}
            ry="1.4"
            fill="#ffffff"
            opacity={cal.glossOpacity}
          />
          <ellipse
            cx={`-${mouthGeometry.width * 0.15}`}
            cy="-1.8"
            rx={mouthGeometry.width * 0.07}
            ry="0.9"
            fill="#ffffff"
            opacity={cal.glossOpacity * 0.7}
          />
        </g>

        {/* Calibration Target Grid Guides (only visible when tuning in operator dashboard) */}
        {showCalibrationGuides && (
          <g>
            <circle cx="0" cy="0" r="2" fill="#00ffcc" />
            <circle cx="0" cy="0" r={mouthGeometry.width * 0.5} stroke="#00ffcc" strokeWidth="1" strokeDasharray="2,2" fill="none" />
            <line x1="-30" y1="0" x2="30" y2="0" stroke="#00ffcc" strokeWidth="0.75" />
            <line x1="0" y1="-20" x2="0" y2="20" stroke="#00ffcc" strokeWidth="0.75" />
          </g>
        )}
      </svg>
    </div>
  );
};
