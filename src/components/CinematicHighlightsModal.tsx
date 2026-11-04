import React, { useState } from 'react';
import { Persona } from '../types';
import {
  Film,
  Sparkles,
  Download,
  Play,
  Pause,
  RefreshCw,
  X,
  Share2,
  CheckCircle,
  Video,
  Hash,
} from 'lucide-react';

interface HighlightClip {
  titleArabic: string;
  hookHeadline: string;
  scriptArabic: string;
  hashtags: string[];
  durationEstimateSec: number;
}

interface CinematicHighlightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePersona: Persona;
  onSpeakClip: (text: string) => Promise<void>;
  isSpeaking: boolean;
  lang?: 'ar' | 'en';
}

export const CinematicHighlightsModal: React.FC<CinematicHighlightsModalProps> = ({
  isOpen,
  onClose,
  activePersona,
  onSpeakClip,
  isSpeaking,
  lang = 'ar',
}) => {
  const [topic, setTopic] = useState('أسرار النجاح في صناعة المحتوى على تيك توك 2026');
  const [clipStyle, setClipStyle] = useState<'viral_tip' | 'funny_qa' | 'gift_shoutout'>('viral_tip');
  const [isGenerating, setIsGenerating] = useState(false);
  const [clip, setClip] = useState<HighlightClip>({
    titleArabic: 'سر الانتشار السريع على تيك توك في 2026',
    hookHeadline: 'هل تعرف السر الحقيقي وراء الفيديوهات الرائجة؟ 🚀',
    scriptArabic: `يا هلا فيكم! الكثير يسألني عن سر الانتشار على تيك توك؛ السر يكمن في أول 3 ثوانٍ والمحتوى التفاعلي الصادق. لا تخف من التجربة وكن عفوياً ومبدعاً دائماً! شارك هذا المقطع مع صانع محتوى تحبه!`,
    hashtags: ['#تيك_توك', '#ذكاء_اصطناعي', '#نصائح_تقنية', '#اكسبلور', '#أحلام_لايف'],
    durationEstimateSec: 15,
  });

  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-highlight-clip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          hostName: activePersona.nameArabic,
          clipStyle,
        }),
      });
      const data = await res.json();
      setClip(data);
    } catch (err) {
      console.warn('Clip generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadClip = () => {
    // If Ahlam video exists, offer direct download of the asset clip
    const fileUrl = activePersona.videoUrl || activePersona.imageUrl || '/assets/ahlam_host_poster.jpg';
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = `tiktok-highlight-${Date.now()}.${fileUrl.endsWith('.webm') ? 'webm' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 shadow-2xl relative space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 p-2 rounded-full transition-all"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-lg">
            <Film size={22} />
          </div>
          <div>
            <h2 className="text-white font-extrabold text-base">
              {lang === 'ar'
                ? 'استوديو مقاطع الهايلايتس السينمائية لتيك توك'
                : 'Cinematic AI Highlight Clips Studio'}
            </h2>
            <p className="text-slate-400 text-xs">
              {lang === 'ar'
                ? 'توليد ونطق مقاطع سينمائية قصيرة وجذابة جاهزة للنشر على ريلز وتيك توك'
                : 'Generate and render cinematic vertical short highlights ready for TikTok and Reels'}
            </p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: 9:16 Vertical Live Preview with Hook Banner */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[270px] bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative aspect-[9/16] flex flex-col justify-between p-3 select-none">
              {/* Host Media */}
              {activePersona.videoUrl ? (
                <video
                  src={activePersona.videoUrl}
                  poster={activePersona.posterUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : activePersona.imageUrl ? (
                <img
                  src={activePersona.imageUrl}
                  alt={activePersona.nameArabic}
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
              ) : (
                <div className="absolute inset-0 bg-slate-950 flex items-center justify-center text-slate-600 text-xs">
                  {activePersona.nameArabic}
                </div>
              )}

              {/* Gradient Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/60 pointer-events-none" />

              {/* Top Viral Hook Headline Card */}
              <div className="relative z-10 animate-pulse">
                <div className="bg-gradient-to-r from-rose-600 to-amber-500 text-white font-black text-xs p-2 rounded-xl text-center shadow-xl border border-white/20">
                  {clip.hookHeadline}
                </div>
              </div>

              {/* Bottom Script & Hashtags */}
              <div className="relative z-10 space-y-2">
                <div className="bg-black/75 backdrop-blur-md p-2.5 rounded-xl border border-white/10 text-right text-xs text-white leading-relaxed font-semibold">
                  "{clip.scriptArabic.slice(0, 110)}..."
                </div>

                <div className="flex flex-wrap gap-1 text-[10px] text-amber-300 font-mono">
                  {clip.hashtags.map((h, i) => (
                    <span key={i} className="bg-white/10 px-1.5 py-0.5 rounded">
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-2 text-center text-[11px] text-slate-400">
              {lang === 'ar' ? 'معاينة عمودية 1080x1920 (9:16)' : '1080x1920 Vertical Preview'}
            </div>
          </div>

          {/* Right: Clip Configuration & Generation */}
          <div className="md:col-span-7 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Topic Selection */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {lang === 'ar' ? 'موضوع مقطع الهايلايتس:' : 'Highlight Topic:'}
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
                  dir="auto"
                />
              </div>

              {/* Clip Style Selector */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {lang === 'ar' ? 'نوع وأسلوب المقطع (Vibe):' : 'Clip Format:'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setClipStyle('viral_tip')}
                    className={`p-2 rounded-xl text-xs font-bold transition-all border ${
                      clipStyle === 'viral_tip'
                        ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    🚀 نصيحة فيروسية
                  </button>
                  <button
                    onClick={() => setClipStyle('funny_qa')}
                    className={`p-2 rounded-xl text-xs font-bold transition-all border ${
                      clipStyle === 'funny_qa'
                        ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    💬 سؤال وجواب
                  </button>
                  <button
                    onClick={() => setClipStyle('gift_shoutout')}
                    className={`p-2 rounded-xl text-xs font-bold transition-all border ${
                      clipStyle === 'gift_shoutout'
                        ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    🎁 شكر الداعمين
                  </button>
                </div>
              </div>

              {/* Generated Script Box */}
              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-cyan-400 flex items-center gap-1">
                    <Sparkles size={13} />
                    {lang === 'ar' ? 'السيناريو المنطوق بالفصحى:' : 'Spoken Arabic Script:'}
                  </span>
                  <span className="text-slate-400 text-[11px] font-mono">
                    ~{clip.durationEstimateSec} ثانية
                  </span>
                </div>
                <p className="text-slate-200 text-xs leading-relaxed text-right" dir="rtl">
                  "{clip.scriptArabic}"
                </p>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-3 pt-3 border-t border-slate-800 flex-wrap">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-700 transition-all active:scale-95"
              >
                <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
                <span>{isGenerating ? (lang === 'ar' ? 'جارِ التوليد...' : 'Generating...') : (lang === 'ar' ? 'توليد سيناريو جديد' : 'Re-generate Script')}</span>
              </button>

              <button
                onClick={() => onSpeakClip(clip.scriptArabic)}
                disabled={isSpeaking}
                className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95"
              >
                <Play size={14} fill="white" />
                <span>{lang === 'ar' ? 'نطق السيناريو بصوت المضيفة' : 'Preview Voice & Lips'}</span>
              </button>

              <button
                onClick={handleDownloadClip}
                className="flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg transition-all active:scale-95"
              >
                <Download size={14} />
                <span>{downloadSuccess ? (lang === 'ar' ? '✓ تم التصدير' : 'Exported!') : (lang === 'ar' ? 'تصدير وتحميل المقطع' : 'Export Clip')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
