import React from 'react';
import { LipSyncCalibration, DEFAULT_LIP_CALIBRATION } from './LipSyncCanvas';
import { VisemeType } from '../types';
import {
  Sliders,
  Crosshair,
  Volume2,
  RefreshCw,
  Play,
  Sparkles,
  Eye,
  Check,
  Palette,
} from 'lucide-react';

interface LipSyncCalibrationPanelProps {
  calibration: LipSyncCalibration;
  onChangeCalibration: (updates: Partial<LipSyncCalibration>) => void;
  onResetCalibration: () => void;
  onTestViseme: (viseme: VisemeType) => void;
  onTestSpokenPhrase: (phrase: string) => void;
  showGuides: boolean;
  onToggleGuides: (show: boolean) => void;
  currentViseme: VisemeType;
  audioLevel: number;
  lang?: 'ar' | 'en';
}

export const LipSyncCalibrationPanel: React.FC<LipSyncCalibrationPanelProps> = ({
  calibration,
  onChangeCalibration,
  onResetCalibration,
  onTestViseme,
  onTestSpokenPhrase,
  showGuides,
  onToggleGuides,
  currentViseme,
  audioLevel,
  lang = 'ar',
}) => {
  const visemeTests: Array<{ type: VisemeType; labelAr: string; labelEn: string; desc: string }> = [
    { type: 'AA', labelAr: 'أَ / ع (AA)', labelEn: 'AA (Open)', desc: 'مد الألف والفتحة' },
    { type: 'EE', labelAr: 'إِ / ي (EE)', labelEn: 'EE (Smile)', desc: 'الياء والكسرة' },
    { type: 'OH', labelAr: 'أُ / و (OH)', labelEn: 'OH (Round)', desc: 'الواو والضمة' },
    { type: 'OO', labelAr: 'ـو ممدودة', labelEn: 'OO (Pucker)', desc: 'استدارة الفم' },
    { type: 'MM', labelAr: 'مْ / ب (MM)', labelEn: 'MM (Closed)', desc: 'إطباق الشفتين' },
    { type: 'TH', labelAr: 'ث / ل (TH)', labelEn: 'TH (Dental)', desc: 'الأسنان واللسان' },
    { type: 'REST', labelAr: 'سكون (Rest)', labelEn: 'Rest', desc: 'ابتسامة هادئة' },
  ];

  const colorPresets = [
    { nameAr: 'وردي مخملي (أحلام)', hex: '#cf5366' },
    { nameAr: 'ياقوتي ملكي', hex: '#b3394c' },
    { nameAr: 'طبيعي خوخي', hex: '#d96e7c' },
    { nameAr: 'توت دافئ', hex: '#942b3b' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-600 flex items-center justify-center text-white shadow-md">
            <Sliders size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-white font-bold text-sm">
                {lang === 'ar' ? 'معايرة ومطابقة الشفاه الفورية (Lip-Sync Engine)' : 'Real-Time Lip-Sync Calibration'}
              </h3>
              <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                {currentViseme} • {Math.round(audioLevel * 100)}% VOL
              </span>
            </div>
            <p className="text-slate-400 text-xs">
              {lang === 'ar'
                ? 'ضبط دقيق لموقع ومقاس واستجابة حركة الشفاه على وجه المضيفة «أحلام» مع النطق العربي الفصيح'
                : 'Sub-pixel alignment, scale, and phoneme responsiveness for Ahlam host video feed'}
            </p>
          </div>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleGuides(!showGuides)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showGuides
                ? 'bg-cyan-950/60 border-cyan-400 text-cyan-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Crosshair size={13} />
            <span>{showGuides ? (lang === 'ar' ? 'إخفاء الشبكة' : 'Hide Guides') : lang === 'ar' ? 'إظهار شبكة المحاذاة' : 'Show Guides'}</span>
          </button>

          <button
            onClick={onResetCalibration}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 transition-all"
            title={lang === 'ar' ? 'استعادة الضبط القياسي' : 'Reset defaults'}
          >
            <RefreshCw size={12} />
            <span>{lang === 'ar' ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* 1. Viseme Testing Buttons (One-Click instant preview) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-white font-bold flex items-center gap-1.5">
            <Sparkles size={14} className="text-amber-400" />
            {lang === 'ar' ? 'اختبار مخارج الحروف العربية المباشر (Visemes):' : 'Instant Arabic Phoneme Tester:'}
          </span>
          <span className="text-[11px] text-slate-400">
            {lang === 'ar' ? 'انقر لمعاينة حركة الشفاه الفورية على الشاشة' : 'Click to preview live viseme morphing'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {visemeTests.map((vt) => {
            const isActive = currentViseme === vt.type;
            return (
              <button
                key={vt.type}
                onClick={() => onTestViseme(vt.type)}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                  isActive
                    ? 'bg-rose-950/60 border-rose-400 text-rose-200 shadow-md ring-1 ring-rose-400/50'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
              >
                <span className="text-xs font-bold leading-tight">{vt.labelAr}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{vt.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Arabic Test Speech phrase */}
        <div className="pt-2 flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400 font-semibold">
            {lang === 'ar' ? 'تجربة النطق الكامل:' : 'Full Speech Test:'}
          </span>
          <button
            onClick={() =>
              onTestSpokenPhrase(
                'يا هلا فيكم جميعاً في بث أحلام المباشر! مطابقة الشفاه تعمل الآن بدقة تامة مع مخارج الحروف العربية.'
              )
            }
            className="flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md active:scale-95"
          >
            <Play size={12} fill="white" />
            <span>{lang === 'ar' ? 'نطق جملة ترحيبية بصوت أحلام المتزامن' : 'Speak Arabic Greeting Test'}</span>
          </button>
        </div>
      </div>

      {/* 2. Position & Geometry Calibration Sliders */}
      <div className="pt-4 border-t border-slate-800 space-y-4">
        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <Crosshair size={14} className="text-cyan-400" />
          {lang === 'ar' ? 'إحداثيات وموقع الشفاه على وجه المضيفة:' : 'Lip Position & Geometry Calibration:'}
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Horizontal Position (X) */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-300">{lang === 'ar' ? 'الموقع الأفقي (X-Axis)' : 'Horizontal X'}</span>
              <span className="text-cyan-400 font-mono font-bold">{calibration.posX.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="42"
              max="58"
              step="0.1"
              value={calibration.posX}
              onChange={(e) => onChangeCalibration({ posX: parseFloat(e.target.value) })}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>يسار (Left)</span>
              <span>المنتصف (Center)</span>
              <span>يمين (Right)</span>
            </div>
          </div>

          {/* Vertical Position (Y) */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-300">{lang === 'ar' ? 'الموقع الرأسي (Y-Axis)' : 'Vertical Y'}</span>
              <span className="text-cyan-400 font-mono font-bold">{calibration.posY.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="36"
              max="48"
              step="0.1"
              value={calibration.posY}
              onChange={(e) => onChangeCalibration({ posY: parseFloat(e.target.value) })}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>أعلى (Up)</span>
              <span>العيار الافتراضي (42.6%)</span>
              <span>أسفل (Down)</span>
            </div>
          </div>

          {/* Scale Width (X) */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-300">{lang === 'ar' ? 'عرض الفم والشفاه (Width Scale)' : 'Width Scale'}</span>
              <span className="text-cyan-400 font-mono font-bold">{calibration.scaleX.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.4"
              step="0.02"
              value={calibration.scaleX}
              onChange={(e) => onChangeCalibration({ scaleX: parseFloat(e.target.value) })}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

          {/* Scale Height (Y) */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-300">{lang === 'ar' ? 'مقدار فتح الفم (Aperture / Height)' : 'Opening Height'}</span>
              <span className="text-cyan-400 font-mono font-bold">{calibration.scaleY.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.5"
              step="0.02"
              value={calibration.scaleY}
              onChange={(e) => onChangeCalibration({ scaleY: parseFloat(e.target.value) })}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 3. Audio Sensitivity & Lip Color Blending */}
      <div className="pt-4 border-t border-slate-800 space-y-4">
        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <Palette size={14} className="text-purple-400" />
          {lang === 'ar' ? 'حساسية الصوت وتدرج لون أحمر الشفاه:' : 'Reactivity & Lipstick Blending:'}
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Reactivity Sensitivity */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-300">{lang === 'ar' ? 'حساسية الاستجابة الصوتية' : 'Audio Reactivity'}</span>
              <span className="text-emerald-400 font-mono font-bold">{calibration.sensitivity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="2.0"
              step="0.1"
              value={calibration.sensitivity}
              onChange={(e) => onChangeCalibration({ sensitivity: parseFloat(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">
              {lang === 'ar' ? 'تتحكم بحركة واتساع الشفاه مع درجات علو الصوت' : 'Controls mouth movement responsiveness to voice volume'}
            </span>
          </div>

          {/* Lip Color Presets */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-300 text-xs block mb-1.5">
              {lang === 'ar' ? 'لون أحمر الشفاه (Lipstick Shade)' : 'Lipstick Shade'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {colorPresets.map((cp) => {
                const isSelected = calibration.lipColor.toLowerCase() === cp.hex.toLowerCase();
                return (
                  <button
                    key={cp.hex}
                    onClick={() => onChangeCalibration({ lipColor: cp.hex })}
                    className={`flex items-center gap-2 p-1.5 rounded-lg border text-[11px] transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-white text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                      style={{ backgroundColor: cp.hex }}
                    />
                    <span className="truncate">{cp.nameAr}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
