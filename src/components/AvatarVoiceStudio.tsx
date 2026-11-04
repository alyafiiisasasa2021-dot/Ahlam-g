import React, { useState } from 'react';
import { Persona, EmotionType, ProsodySettings } from '../types';
import { PERSONAS } from '../data/personas';
import { VoiceClarityCheckModal } from './VoiceClarityCheckModal';
import { VoiceTestRecorder } from './VoiceTestRecorder';
import { AudioSpectrumVisualizer } from './AudioSpectrumVisualizer';
import {
  Sliders,
  Sparkles,
  Volume2,
  Palette,
  Camera,
  Play,
  Check,
  Smile,
  Zap,
  Mic,
  Headphones,
  Radio,
  ChevronDown,
  Wind,
  Activity,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';

interface AvatarVoiceStudioProps {
  currentPersona: Persona;
  currentEmotion: EmotionType;
  onSelectPersona: (p: Persona) => void;
  onUpdatePersona: (updates: Partial<Persona>) => void;
  onChangeEmotion: (emotion: EmotionType) => void;
  onTestSpeech: (sampleText: string) => void;
  lang?: 'ar' | 'en';
  elevenLabsKey?: string;
  onUpdateElevenLabsKey?: (key: string) => void;
  elevenLabsVoiceId?: string;
  onUpdateElevenLabsVoiceId?: (id: string) => void;
  isSpeaking?: boolean;
  audioLevel?: number;
  onOpenImageReplacementModal?: () => void;
  prosodySettings?: ProsodySettings;
  onUpdateProsodySettings?: (updates: Partial<ProsodySettings>) => void;
}

export const AvatarVoiceStudio: React.FC<AvatarVoiceStudioProps> = ({
  currentPersona,
  currentEmotion,
  onSelectPersona,
  onUpdatePersona,
  onChangeEmotion,
  onTestSpeech,
  lang = 'ar',
  elevenLabsKey = '',
  onUpdateElevenLabsKey,
  elevenLabsVoiceId = '21m00Tcm4TlvDq8ikWAM',
  onUpdateElevenLabsVoiceId,
  isSpeaking = false,
  audioLevel = 0,
  onOpenImageReplacementModal,
  prosodySettings = {
    enabled: true,
    breathPauses: true,
    breathPauseDurationMs: 140,
    rhythmVariance: 0.12,
    tonalInflection: 0.16,
    breathVolumeDip: true,
  },
  onUpdateProsodySettings,
}) => {
  const [isClarityModalOpen, setIsClarityModalOpen] = useState<boolean>(false);
  const [isVoiceTestRecorderOpen, setIsVoiceTestRecorderOpen] = useState<boolean>(false);

  const backgrounds = [
    { id: 'dubai_skyline', labelAr: 'أفق دبي المستقبلي', labelEn: 'Dubai Skyline' },
    { id: 'arabesque_lounge', labelAr: 'مجلس أرابيسك فاخر', labelEn: 'Arabesque Lounge' },
    { id: 'cyber_neon', labelAr: 'استوديو جيمنج وRGB', labelEn: 'Cyber RGB Studio' },
    { id: 'studio_clean', labelAr: 'استوديو إعلامي أبيض', labelEn: 'Clean Media Studio' },
    { id: 'chroma_green', labelAr: 'شاشة خضراء (OBS Chroma)', labelEn: 'Green Screen (OBS)' },
  ];

  const lightings = [
    { id: 'cyber_cyan', labelAr: 'إضاءة تقنية نيون (Cyan)', labelEn: 'Cyber Cyan' },
    { id: 'warm_golden', labelAr: 'إضاءة دافئة ذهبية', labelEn: 'Warm Golden' },
    { id: 'sunset_glow', labelAr: 'توهج الغروب الوردي', labelEn: 'Sunset Glow' },
    { id: 'daylight', labelAr: 'إضاءة نهارية احترافية', labelEn: 'Studio Daylight' },
  ];

  const emotions: Array<{ id: EmotionType; labelAr: string; labelEn: string; icon: string }> = [
    { id: 'joyful', labelAr: 'مبهجة وسعيدة', labelEn: 'Joyful', icon: '😄' },
    { id: 'serious', labelAr: 'جادة ورزينة', labelEn: 'Serious', icon: '🧐' },
    { id: 'encouraging', labelAr: 'مشجعة ومحفزة', labelEn: 'Encouraging', icon: '🔥' },
    { id: 'friendly', labelAr: 'بشوشة وودودة', labelEn: 'Friendly', icon: '😊' },
    { id: 'enthusiastic', labelAr: 'حماسية وملهمة', labelEn: 'Enthusiastic', icon: '⚡' },
    { id: 'thinking', labelAr: 'تفكير واستماع', labelEn: 'Thinking', icon: '🤔' },
    { id: 'witty', labelAr: 'ذكية ومرحة', labelEn: 'Witty', icon: '✨' },
    { id: 'grateful', labelAr: 'ممتنة وشاكرة', labelEn: 'Grateful', icon: '🙏' },
    { id: 'calm', labelAr: 'هادئة ورزينة', labelEn: 'Calm', icon: '🌿' },
  ];

  const sampleTestPhrases = [
    'يا هلا والله وغلا بالجميع! منورين البث يا أحلى متابعين، نورتوا اللايف ويسعدني حضوركم جميعاً!',
    'تسلم إيدك يا غالي على هالهدية الحلوة والدعم اللي يشرح الصدر! ربي يسعدك ويوفقك دائماً!',
    'سؤالك صيدلانياً في الصميم! خذ هذه النصيحة السريعة وطبقها وبإذن الله بتشوف الفرق والعافية!',
  ];

  const [customTestPhrase, setCustomTestPhrase] = useState(
    'يا هلا والله وغلا بالجميع! منورين البث يا أطيب ناس، أنا معكم لايف ومستعدة للإجابة على كل استفساراتكم ومشاركتكم أحلى السوالف والنصائح!'
  );

  const voiceToneProfiles = [
    {
      id: 'shimmer',
      nameArabic: 'شقير أنثوي دافئ',
      subArabic: 'شقير (Shimmer)',
      categoryArabic: 'أنثوي دافئ',
      nameEnglish: 'Shimmer - Warm Feminine',
      categoryEnglish: 'Warm Feminine',
      descriptionArabic: 'نبرة صوت أنثوية دافئة وناعمة، تفيض بالود والهدوء ومثالية للأمسيات، الاستشارات، واللايف ستايل.',
      geminiVoice: 'Aoede',
      recommendedPitch: 1.06,
      recommendedSpeed: 0.98,
      samplePhrase: 'أهلاً وسهلاً بكم في بثنا اللطيف، أتمنى لكم وقتاً دافئاً وممتعاً معنا في هذه الأمسية الجميلة.',
      gradient: 'from-rose-500/20 via-pink-500/10 to-amber-500/10',
      activeBorder: 'border-rose-400 ring-1 ring-rose-400/50 shadow-rose-950/40',
      badge: 'أنثوي دافئ',
      icon: '🌸',
    },
    {
      id: 'coral',
      nameArabic: 'كورال أنثوي حيوي',
      subArabic: 'كورال (Coral)',
      categoryArabic: 'أنثوي حيوي',
      nameEnglish: 'Coral - Lively Feminine',
      categoryEnglish: 'Lively Feminine',
      descriptionArabic: 'نبرة صوت أنثوية مفعمة بالحيوية والحماس وسريعة البديهة، ممتازة للتحديات وتفاعل التكبيس.',
      geminiVoice: 'Puck',
      recommendedPitch: 1.15,
      recommendedSpeed: 1.06,
      samplePhrase: 'يا هلا بكل الأبطال المنضمين لللايف! شدوا الهمة والتكبيس ودعونا نحقق أعلى نقاط اليوم!',
      gradient: 'from-amber-500/20 via-orange-500/10 to-rose-500/10',
      activeBorder: 'border-amber-400 ring-1 ring-amber-400/50 shadow-amber-950/40',
      badge: 'أنثوي حيوي',
      icon: '🔥',
    },
    {
      id: 'nova',
      nameArabic: 'نوفا أنثوي مشرق',
      subArabic: 'نوفا (Nova)',
      categoryArabic: 'أنثوي مشرق ومشرّف',
      nameEnglish: 'Nova - Bright Feminine',
      categoryEnglish: 'Bright Feminine',
      descriptionArabic: 'نبرة صوت أنثوية واثقة، صافية ومشرقة بمخارج حروف دقيقة جداً، مثالية للأخبار والتقنية والمحتوى الاحترافي.',
      geminiVoice: 'Kore',
      recommendedPitch: 1.10,
      recommendedSpeed: 1.02,
      samplePhrase: 'السلام عليكم ورحمة الله، نستعرض معكم اليوم أبرز التطورات والابتكارات في عالم الذكاء الاصطناعي.',
      gradient: 'from-cyan-500/20 via-blue-500/10 to-teal-500/10',
      activeBorder: 'border-cyan-400 ring-1 ring-cyan-400/50 shadow-cyan-950/40',
      badge: 'أنثوي مشرق',
      icon: '✨',
    },
    {
      id: 'sage',
      nameArabic: 'سائح هادئ ومتوازن',
      subArabic: 'سائح (Sage)',
      categoryArabic: 'هادئ ومتوازن',
      nameEnglish: 'Sage - Calm & Balanced',
      categoryEnglish: 'Calm & Balanced',
      descriptionArabic: 'نبرة صوت رصينة وهادئة ومتوازنة تمنح شعوراً بالاتزان والعمق، ممتازة للبودكاست والحوار الفكري.',
      geminiVoice: 'Fenrir',
      recommendedPitch: 0.96,
      recommendedSpeed: 0.96,
      samplePhrase: 'الهدوء والتوازن هما سر التفكير السليم. مرحباً بكم في مساحتنا الحوارية المتزنة والعميقة.',
      gradient: 'from-emerald-500/20 via-teal-500/10 to-green-500/10',
      activeBorder: 'border-emerald-400 ring-1 ring-emerald-400/50 shadow-emerald-950/40',
      badge: 'هادئ ومتوازن',
      icon: '🌿',
    },
    {
      id: 'alloy',
      nameArabic: 'الوي محايد',
      subArabic: 'الوي (Alloy)',
      categoryArabic: 'محايد',
      nameEnglish: 'Alloy - Neutral',
      categoryEnglish: 'Neutral',
      descriptionArabic: 'نبرة صوت عصرية متوازنة ومحايدة، واضحة ومباشرة ومناسبة لقراءة الرسائل والأسئلة العامة والإعلانات.',
      geminiVoice: 'Charon',
      recommendedPitch: 1.00,
      recommendedSpeed: 1.00,
      samplePhrase: 'نستعرض الآن باقة من الأسئلة والتعليقات الواردة من المتابعين الكرام في صندوق الشات.',
      gradient: 'from-slate-700/30 via-slate-800/20 to-zinc-700/20',
      activeBorder: 'border-slate-400 ring-1 ring-slate-400/50 shadow-slate-950/40',
      badge: 'محايد',
      icon: '🎙️',
    },
    {
      id: 'fable',
      nameArabic: 'فيلا سردي',
      subArabic: 'فيلا (Fable)',
      categoryArabic: 'سردي وقصصي',
      nameEnglish: 'Fable - Narrative',
      categoryEnglish: 'Narrative Storytelling',
      descriptionArabic: 'نبرة صوت درامية دافئة معبرة ومثيرة للشغف، مصممة لسرد القصص، استعراض التجارب وتلخيص الكتب.',
      geminiVoice: 'Fenrir',
      recommendedPitch: 1.04,
      recommendedSpeed: 0.94,
      samplePhrase: 'دعوني أروي لكم قصة شيقة حدثت في كواليس هذا الابتكار الاستثنائي الذي أدهش العالم.',
      gradient: 'from-purple-500/20 via-indigo-500/10 to-violet-500/10',
      activeBorder: 'border-purple-400 ring-1 ring-purple-400/50 shadow-purple-950/40',
      badge: 'سردي',
      icon: '📖',
    },
  ];

  const handleAuditionTone = (tone: (typeof voiceToneProfiles)[0]) => {
    onUpdatePersona({
      voiceName: tone.id,
      voicePitch: tone.recommendedPitch,
      voiceSpeed: tone.recommendedSpeed,
      defaultTone: `${tone.nameArabic} - ${tone.categoryArabic}`,
    });
    onTestSpeech(tone.samplePhrase);
  };

  const handleSelectTone = (tone: (typeof voiceToneProfiles)[0]) => {
    onUpdatePersona({
      voiceName: tone.id,
      voicePitch: tone.recommendedPitch,
      voiceSpeed: tone.recommendedSpeed,
      defaultTone: `${tone.nameArabic} - ${tone.categoryArabic}`,
    });
  };

  // Pre-configured voice delivery profiles that dynamically adjust pitch & speech speed
  const voiceDeliveryPresets = [
    {
      id: 'energized',
      nameArabic: 'حماسي وطاقة عالية (Energized)',
      nameEnglish: 'Energized',
      pitch: 1.16,
      speed: 1.12,
      icon: '⚡',
      badge: 'طاقة عالية وتكبيس',
      descriptionArabic: 'إيقاع سريع وطبقة صوت مرتفعة مفعمة بالحماس والتفاعل، تناسب جولات التحدي ومطالبة المتابعين بالتكبيس والمشاركة.',
      descriptionEnglish: 'Fast tempo and high energetic pitch tailored for competitive PK battles and tap storms.',
      samplePhrase: 'يا هلا والله بكل الحضور! شدوا الهمة والتكبيس يا أبطال، اليوم التحدي نار ونريد الوصول للمركز الأول!',
    },
    {
      id: 'professional',
      nameArabic: 'مهني ورسمي وإعلامي (Professional)',
      nameEnglish: 'Professional',
      pitch: 1.02,
      speed: 1.00,
      icon: '🎙️',
      badge: 'إعلامي ومحكم',
      descriptionArabic: 'طبقة صوت متزنة ورصينة مع مخارج حروف واضحة ونبرة واثقة، تناسب المحتوى العلمي، الصيدلاني، والتقني والإعلانات الرسمية.',
      descriptionEnglish: 'Balanced broadcast pitch with measured pace and crisp diction for tech and educational content.',
      samplePhrase: 'أهلاً بكم في تغطيتنا المباشرة، نستعرض معكم اليوم أبرز الابتكارات والمفاهيم العلمية والتقنية الحديثة.',
    },
    {
      id: 'whisper_calm',
      nameArabic: 'همس وهدوء متزن (Whisper / Calm)',
      nameEnglish: 'Whisper / Calm',
      pitch: 0.92,
      speed: 0.88,
      icon: '🌙',
      badge: 'هادئ ومسترخي',
      descriptionArabic: 'نبرة ناعمة هادئة ومريحة للأعصاب بوتيرة متأنية ومسترخية، تناسب جلسات البودكاست الليلية والاسترخاء.',
      descriptionEnglish: 'Soft, gentle, lower pitch with slow soothing rhythm for late-night intimate chats.',
      samplePhrase: 'مساء الخير والهدوء لكل المنضمين معنا في هذه الأمسية اللطيفة، خذوا نفساً عميقاً واستمتعوا باللحظة.',
    },
    {
      id: 'warm_storyteller',
      nameArabic: 'دافئ وروائي (Warm & Storyteller)',
      nameEnglish: 'Warm & Storyteller',
      pitch: 1.04,
      speed: 0.95,
      icon: '📖',
      badge: 'سرد وقصص',
      descriptionArabic: 'نبرة دافئة معبرة ومثيرة للشغف تأخذ المشاهد في رحلة قصصية مشوقة مع تدرج درامي جذاب.',
      descriptionEnglish: 'Expressive storytelling cadence with warm undertones and engaging narrative pauses.',
      samplePhrase: 'دعوني أروي لكم قصة شيقة حدثت في كواليس هذا الابتكار الاستثنائي الذي أدهش الجميع.',
    },
    {
      id: 'casual_friendly',
      nameArabic: 'عفوي وودي (Casual & Friendly)',
      nameEnglish: 'Casual & Friendly',
      pitch: 1.08,
      speed: 1.04,
      icon: '😊',
      badge: 'عفوي وترحيبي',
      descriptionArabic: 'إلقاء طبيعي مرح وقريب من القلب للترحيب بالمتابعين والدردشة اليومية والردود السريعة على الشات.',
      descriptionEnglish: 'Natural, warm, upbeat conversational cadence for friendly Q&A and daily chat.',
      samplePhrase: 'يا هلا فيكم نورتوا البث! يسعد مساكم جميعاً، من أي بلد تتابعوننا اليوم وما هي أخباركم؟',
    },
    {
      id: 'fast_gaming',
      nameArabic: 'ألعاب وسرعة بديهة (Fast-Paced Gaming)',
      nameEnglish: 'Fast-Paced Gaming',
      pitch: 1.14,
      speed: 1.20,
      icon: '🎮',
      badge: 'سرعة استجابة',
      descriptionArabic: 'إيقاع فائق السرعة وتفاعل لحظي مع مجريات البث ومنافسات الألعاب والمواقف المفاجئة.',
      descriptionEnglish: 'Rapid-fire commentary with hyper-responsive reaction speed for high-action streams.',
      samplePhrase: 'انتبهوا من اليمين، التكبيس الآن، الهجمة قادمة ركزوا معي في الثواني الأخيرة الفوز لنا بإذن الله!',
    },
  ];

  // Detect active preset based on current pitch & speed
  const activeDeliveryPreset = voiceDeliveryPresets.find(
    (p) =>
      Math.abs(p.pitch - currentPersona.voicePitch) < 0.025 &&
      Math.abs(p.speed - currentPersona.voiceSpeed) < 0.025
  );
  const selectedPresetId = activeDeliveryPreset ? activeDeliveryPreset.id : 'custom';

  const handleSelectDeliveryPreset = (presetId: string) => {
    const targetPreset = voiceDeliveryPresets.find((p) => p.id === presetId);
    if (targetPreset) {
      onUpdatePersona({
        voicePitch: targetPreset.pitch,
        voiceSpeed: targetPreset.speed,
      });
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl">
      {/* 1. Host Character Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-cyan-400" />
            <h3 className="text-white font-bold text-sm">
              {lang === 'ar' ? 'اختيار المضيفة الافتراضية' : 'Select Virtual Host Persona'}
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {lang === 'ar' ? '4 شخصيات عربية متقنة' : '4 Distinct Arabic Personas'}
          </span>
        </div>

        {/* IMAGE REPLACEMENT MODE TRIGGER BANNER */}
        {onOpenImageReplacementModal && (
          <div className="mb-4 bg-gradient-to-r from-rose-950/60 via-pink-950/40 to-slate-900 border border-rose-500/40 hover:border-rose-400/80 p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-lg transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-900/50 group-hover:scale-105 transition-transform">
                <Camera size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-white font-extrabold text-xs sm:text-sm">
                    {lang === 'ar' ? 'وضع استبدال وتخصيص صورة المضيفة 🖼️' : 'Image Replacement & Custom Avatar Mode'}
                  </h4>
                  <span className="text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30 px-2 py-0.5 rounded-full">
                    {currentPersona.imageUrl ? (lang === 'ar' ? 'صورة مخصصة نشطة' : 'Custom Image Active') : (lang === 'ar' ? 'فيديو المضيفة الرسمي' : 'Official Video Rig')}
                  </span>
                </div>
                <p className="text-slate-300 text-[11px] mt-0.5">
                  {lang === 'ar'
                    ? 'ارفع صورة شخصية من جهازك أو اختر صورة صيدلانية معتمدة مع مزامنة الشفاه الكاملة، أو أضف شريحة عرض توضيحي (PIP).'
                    : 'Upload any custom avatar photo from your device, choose curated portraits, or project presentation slides on stream.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenImageReplacementModal}
              className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-2 whitespace-nowrap"
            >
              <Camera size={14} />
              <span>{lang === 'ar' ? 'فتح وضع استبدال الصورة 📸' : 'Open Image Replacement Studio 📸'}</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PERSONAS.map((p) => {
            const isSelected = p.id === currentPersona.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPersona(p)}
                className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between overflow-hidden relative ${
                  isSelected
                    ? 'bg-rose-950/40 border-rose-400 shadow-md shadow-rose-950/40 ring-1 ring-rose-400/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
              >
                <div>
                  {/* Poster preview if available */}
                  {p.posterUrl && (
                    <div className="w-full h-24 mb-2 rounded-lg overflow-hidden relative border border-white/10 bg-black">
                      <img
                        src={p.posterUrl}
                        alt={p.nameArabic}
                        className="w-full h-full object-cover object-top"
                      />
                      <span className="absolute bottom-1 right-1 text-[9px] bg-rose-600/90 text-white font-bold px-1.5 py-0.2 rounded">
                        {p.videoUrl ? 'HD Video' : 'HD Photo'}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                      {p.badge}
                    </span>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px]">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <h4 className="text-white font-bold text-sm">
                    {lang === 'ar' ? p.nameArabic : p.nameEnglish}
                  </h4>
                  <p className="text-slate-300 text-[11px] font-medium mt-0.5">
                    {lang === 'ar' ? p.titleArabic : p.titleEnglish}
                  </p>
                  <p className="text-slate-400 text-[10px] mt-1 line-clamp-2">
                    {lang === 'ar' ? p.descriptionArabic : p.descriptionEnglish}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{p.hairStyle.split(' ')[0]}</span>
                  <span className="text-cyan-300 font-mono">{p.voiceName}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Voice Tone Timbre Profiles & Audio Testing Studio */}
      <div className="pt-4 border-t border-slate-800 space-y-5">
        {/* Section Header */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Volume2 size={18} />
            </div>
            <div>
              <h3 className="text-white font-extrabold text-sm">
                {lang === 'ar' ? 'نبرة الصوت واختبار الأداء الصوتي' : 'Voice Tone Timbre & Audio Testing Studio'}
              </h3>
              <p className="text-slate-400 text-[11px]">
                {lang === 'ar'
                  ? '6 نبرات صوتية عربية متخصصة ومصممة للبث المباشر مع استماع فوري واختبار الترددات'
                  : '6 distinct Arabic voice profiles with instant audition, pitch tuning, and live spectrum feedback'}
              </p>
            </div>
          </div>

          {/* Test Microphone Button */}
          <button
            type="button"
            onClick={() => setIsVoiceTestRecorderOpen(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl shadow-md border border-emerald-400/40 transition-all active:scale-95 cursor-pointer"
          >
            <Mic size={14} className="animate-pulse" />
            <span>{lang === 'ar' ? 'اختبار الميكروفون (Test Microphone)' : 'Test Microphone'}</span>
          </button>
        </div>

        {/* 2.1 The 6 Voice Tone Profiles Grid */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Headphones size={13} className="text-cyan-400" />
              <span>{lang === 'ar' ? 'اختر نبرة الصوت المعتمدة للبث:' : 'Select Voice Timbre Profile:'}</span>
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {lang === 'ar' ? 'انقر للاستماع أو الاعتماد' : 'Click to Audition or Apply'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {voiceToneProfiles.map((tone) => {
              const isSelected =
                currentPersona.voiceName.toLowerCase() === tone.id.toLowerCase() ||
                (currentPersona.voiceName.toLowerCase() === 'aoede' && tone.id === 'shimmer') ||
                (currentPersona.voiceName.toLowerCase() === 'puck' && tone.id === 'coral') ||
                (currentPersona.voiceName.toLowerCase() === 'kore' && tone.id === 'nova') ||
                (currentPersona.voiceName.toLowerCase() === 'fenrir' && tone.id === 'sage') ||
                (currentPersona.voiceName.toLowerCase() === 'charon' && tone.id === 'alloy');

              return (
                <div
                  key={tone.id}
                  onClick={() => handleSelectTone(tone)}
                  className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between relative bg-gradient-to-br ${tone.gradient} cursor-pointer ${
                    isSelected
                      ? `${tone.activeBorder} shadow-lg ring-1`
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/70 hover:bg-slate-900/70'
                  }`}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                >
                  <div>
                    {/* Top Tag & Active Check */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg">{tone.icon}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900/80 border border-white/10 text-white">
                        {lang === 'ar' ? tone.categoryArabic : tone.categoryEnglish}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs shadow-sm">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    {/* Tone Title & Subtitle */}
                    <div className="flex items-baseline justify-between gap-1 mb-1">
                      <h4 className="text-white font-extrabold text-sm">
                        {lang === 'ar' ? tone.nameArabic : tone.nameEnglish}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono font-medium">
                        {tone.subArabic}
                      </span>
                    </div>

                    {/* Tone Description */}
                    <p className="text-slate-300 text-[11px] leading-relaxed mb-3">
                      {lang === 'ar' ? tone.descriptionArabic : tone.descriptionArabic}
                    </p>
                  </div>

                  {/* Card Bottom: Audition Button & Pitch/Speed Info */}
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-slate-400">
                      P: {tone.recommendedPitch}x • S: {tone.recommendedSpeed}x
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAuditionTone(tone);
                      }}
                      className="flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-2.5 py-1 rounded-xl border border-white/15 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Play size={11} fill="white" />
                      <span>{lang === 'ar' ? 'استماع للنبرة 🔊' : 'Audition'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2.2 Pre-Configured Voice Profiles Dropdown & Dynamic Pitch/Speed Tuning */}
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-4">
          {/* Section Heading */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                <Sliders size={14} />
              </div>
              <div>
                <h4 className="text-white font-extrabold text-xs">
                  {lang === 'ar'
                    ? 'أنماط الإلقاء المجهزة مسبقاً (Voice Delivery Profiles)'
                    : 'Pre-Configured Voice Profiles'}
                </h4>
                <p className="text-slate-400 text-[11px]">
                  {lang === 'ar'
                    ? 'قائمة منسدلة لتعديل طبقة الصوت (Pitch) وسرعة النطق (Speed) ديناميكياً بضغطة واحدة'
                    : 'Select a pre-configured profile to dynamically adjust pitch and speed settings'}
                </p>
              </div>
            </div>

            {/* Current Active Preset Tag */}
            <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-950/70 text-cyan-300 border border-cyan-500/40">
              {activeDeliveryPreset
                ? `${activeDeliveryPreset.icon} ${activeDeliveryPreset.nameEnglish}`
                : '🎛️ Custom Tuning'}
            </span>
          </div>

          {/* DROPDOWN SELECTOR & AUDITION BUTTON */}
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <div className="flex-1 relative">
              <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">
                {lang === 'ar'
                  ? 'اختر نمط الإلقاء المعتمد من القائمة المنسدلة:'
                  : 'Select Voice Delivery Profile:'}
              </label>
              <div className="relative">
                <select
                  value={selectedPresetId}
                  onChange={(e) => handleSelectDeliveryPreset(e.target.value)}
                  className="w-full appearance-none bg-slate-900 border border-slate-700 hover:border-cyan-500/70 focus:border-cyan-400 rounded-xl py-2.5 px-3.5 pr-9 text-xs font-bold text-white shadow-inner cursor-pointer transition-all focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                >
                  <option value="energized">
                    ⚡ حماسي وطاقة عالية (Energized) — Pitch: 1.16x | Speed: 1.12x
                  </option>
                  <option value="professional">
                    🎙️ مهني ورسمي وإعلامي (Professional) — Pitch: 1.02x | Speed: 1.00x
                  </option>
                  <option value="whisper_calm">
                    🌙 همس وهدوء متزن (Whisper / Calm) — Pitch: 0.92x | Speed: 0.88x
                  </option>
                  <option value="warm_storyteller">
                    📖 دافئ وسرد قصصي (Warm & Storyteller) — Pitch: 1.04x | Speed: 0.95x
                  </option>
                  <option value="casual_friendly">
                    😊 عفوي وودي (Casual & Friendly) — Pitch: 1.08x | Speed: 1.04x
                  </option>
                  <option value="fast_gaming">
                    🎮 ألعاب وسرعة بديهة (Fast-Paced Gaming) — Pitch: 1.14x | Speed: 1.20x
                  </option>
                  <option value="custom">
                    🎛️ مخصص يدوي (Custom Manual Tuning)
                  </option>
                </select>
                <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <ChevronDown size={14} />
                </div>
              </div>
            </div>

            {/* Audition Preset Button */}
            <div className="sm:self-end">
              <button
                type="button"
                onClick={() => {
                  const phrase = activeDeliveryPreset
                    ? activeDeliveryPreset.samplePhrase
                    : 'السلام عليكم ورحمة الله، أهلاً بكم جميعاً في بثنا المباشر!';
                  onTestSpeech(phrase);
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Play size={12} fill="white" />
                <span>{lang === 'ar' ? 'استماع للنمط 🔊' : 'Audition Profile 🔊'}</span>
              </button>
            </div>
          </div>

          {/* Quick Preset Chips for 1-Click Switching */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[11px] text-slate-400 font-semibold ml-1">
              {lang === 'ar' ? 'تبديل سريع:' : 'Quick Select:'}
            </span>
            {voiceDeliveryPresets.map((preset) => {
              const isCurrent = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectDeliveryPreset(preset.id)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-sm ring-1 ring-cyan-400/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <span>{preset.icon}</span>
                  <span>{lang === 'ar' ? preset.nameEnglish : preset.nameEnglish}</span>
                </button>
              );
            })}
          </div>

          {/* Active Preset Description Card */}
          {activeDeliveryPreset && (
            <div className="bg-slate-900/70 border border-slate-800 p-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-xl">{activeDeliveryPreset.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold">
                      {lang === 'ar' ? activeDeliveryPreset.nameArabic : activeDeliveryPreset.nameEnglish}
                    </span>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                      {activeDeliveryPreset.badge}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    {lang === 'ar'
                      ? activeDeliveryPreset.descriptionArabic
                      : activeDeliveryPreset.descriptionEnglish}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono">
                <div className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-cyan-400">
                  Pitch: <span className="font-bold">{activeDeliveryPreset.pitch}x</span>
                </div>
                <div className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-emerald-400">
                  Speed: <span className="font-bold">{activeDeliveryPreset.speed}x</span>
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Sliders (Directly updated by dropdown or manual fine-tuning) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
            {/* Speed Slider */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/90">
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-slate-300 font-semibold">
                  {lang === 'ar' ? 'سرعة الكلام (Speech Speed)' : 'Speech Speed'}
                </span>
                <span className="text-cyan-400 font-mono font-bold">{currentPersona.voiceSpeed}x</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.25"
                step="0.02"
                value={currentPersona.voiceSpeed}
                onChange={(e) => onUpdatePersona({ voiceSpeed: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>0.8x (متأنية)</span>
                <span>1.0x (طبيعية)</span>
                <span>1.25x (سريعة)</span>
              </div>
            </div>

            {/* Pitch Slider */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/90">
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-slate-300 font-semibold">
                  {lang === 'ar' ? 'طبقة الصوت (Voice Pitch)' : 'Voice Pitch'}
                </span>
                <span className="text-cyan-400 font-mono font-bold">{currentPersona.voicePitch}x</span>
              </div>
              <input
                type="range"
                min="0.85"
                max="1.25"
                step="0.02"
                value={currentPersona.voicePitch}
                onChange={(e) => onUpdatePersona({ voicePitch: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>عميق ودافئ</span>
                <span>متوازن</span>
                <span>مشرق وحيوي</span>
              </div>
            </div>

            {/* Active Tone & Dynamic Profile Summary */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/90 flex flex-col justify-between">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold">
                  {lang === 'ar' ? 'النبرة والنمط النشط' : 'Active Voice State'}
                </span>
                <span className="text-emerald-400 font-mono text-[11px] font-bold">
                  {currentPersona.voiceName}
                </span>
              </div>
              <div className="mt-2 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs text-slate-200 truncate font-semibold flex items-center justify-between">
                <span>{currentPersona.defaultTone || currentPersona.voiceName}</span>
                <span className="text-[10px] text-cyan-400 font-mono">
                  {currentPersona.voiceSpeed}x / {currentPersona.voicePitch}x
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2.2.1 HUMAN-LIKE PROSODY CONTROLLER (متحكم الإيقاع والتنفس البشري) */}
        <div className="bg-slate-950/90 p-4 rounded-2xl border border-indigo-500/40 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 text-indigo-300 flex items-center justify-center border border-indigo-500/40 shadow-inner">
                <Wind size={16} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-white font-extrabold text-xs sm:text-sm">
                    {lang === 'ar' ? 'متحكم الإيقاع والتنفس البشري (Human-Like Prosody)' : 'Human-Like Prosody Controller'}
                  </h4>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                    prosodySettings.enabled
                      ? 'bg-indigo-950 text-indigo-300 border-indigo-400/50 animate-pulse'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}>
                    {prosodySettings.enabled
                      ? (lang === 'ar' ? 'الإيقاع البشري نشط 🌸' : 'Human Prosody Active')
                      : (lang === 'ar' ? 'نمط آلي أحادي' : 'Robotic Baseline')}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  {lang === 'ar'
                    ? 'يضيف وقفات تنفس واقعية بين الجمل، وتنوعاً في سرعة الإلقاء، وتنغيماً صوتياً دافئاً للتخلص من الرتابة الآلية.'
                    : 'Adds subtle breath pauses at punctuation, varying speech rhythm, and melodic pitch inflections to eliminate robotic cadence.'}
                </p>
              </div>
            </div>

            {/* Master Prosody Toggle */}
            <button
              type="button"
              onClick={() =>
                onUpdateProsodySettings &&
                onUpdateProsodySettings({ enabled: !prosodySettings.enabled })
              }
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border shadow-md active:scale-95 ${
                prosodySettings.enabled
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-400 ring-1 ring-indigo-400/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
            >
              <span>{prosodySettings.enabled ? '✓ مفعل' : 'معطل'}</span>
              <span>{lang === 'ar' ? '(انقر للتبديل)' : '(Toggle)'}</span>
            </button>
          </div>

          {/* Prosody Fine-Tuning Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
            {/* Breath Pauses */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/90 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-200 font-semibold flex items-center gap-1">
                  <Wind size={13} className="text-indigo-400" />
                  <span>{lang === 'ar' ? 'وقفات التنفس الطبيعي' : 'Breath Pauses'}</span>
                </span>
                <span className="text-indigo-400 font-mono font-bold">
                  {prosodySettings.breathPauseDurationMs}ms
                </span>
              </div>
              <input
                type="range"
                min="60"
                max="260"
                step="10"
                value={prosodySettings.breathPauseDurationMs}
                disabled={!prosodySettings.enabled}
                onChange={(e) =>
                  onUpdateProsodySettings &&
                  onUpdateProsodySettings({ breathPauseDurationMs: parseInt(e.target.value) })
                }
                className="w-full accent-indigo-500 cursor-pointer disabled:opacity-40"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>سريعة (60ms)</span>
                <span>طبيعية (140ms)</span>
                <span>عميقة (260ms)</span>
              </div>
            </div>

            {/* Rhythm Variance */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/90 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-200 font-semibold flex items-center gap-1">
                  <Activity size={13} className="text-purple-400" />
                  <span>{lang === 'ar' ? 'تنوع إيقاع الكلام' : 'Rhythm Variance'}</span>
                </span>
                <span className="text-purple-400 font-mono font-bold">
                  {Math.round(prosodySettings.rhythmVariance * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.25"
                step="0.02"
                value={prosodySettings.rhythmVariance}
                disabled={!prosodySettings.enabled}
                onChange={(e) =>
                  onUpdateProsodySettings &&
                  onUpdateProsodySettings({ rhythmVariance: parseFloat(e.target.value) })
                }
                className="w-full accent-purple-500 cursor-pointer disabled:opacity-40"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>رتابة (0%)</span>
                <span>عفوي (12%)</span>
                <span>حيوي (25%)</span>
              </div>
            </div>

            {/* Tonal Inflection */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/90 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-200 font-semibold flex items-center gap-1">
                  <Sparkles size={13} className="text-pink-400" />
                  <span>{lang === 'ar' ? 'التنغيم والنبرة العاطفية' : 'Tonal Inflection'}</span>
                </span>
                <span className="text-pink-400 font-mono font-bold">
                  {Math.round(prosodySettings.tonalInflection * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.30"
                step="0.02"
                value={prosodySettings.tonalInflection}
                disabled={!prosodySettings.enabled}
                onChange={(e) =>
                  onUpdateProsodySettings &&
                  onUpdateProsodySettings({ tonalInflection: parseFloat(e.target.value) })
                }
                className="w-full accent-pink-500 cursor-pointer disabled:opacity-40"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>أحادي (0%)</span>
                <span>دافئ (16%)</span>
                <span>تعبيري (30%)</span>
              </div>
            </div>
          </div>

          {/* Quick Audition & Instant Comparison Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
            <span className="text-xs text-slate-300 font-medium">
              {lang === 'ar' ? 'مقارنة فورية لنبرة الصوت والإيقاع:' : 'Immediate Audition Comparison:'}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onUpdateProsodySettings) onUpdateProsodySettings({ enabled: true });
                  onTestSpeech(
                    'يا هلا وغلا بكل المنضمين معنا اليوم! سؤالك صيدلانياً في الصميم، خذ هذه النصيحة وطبقها وبإذن الله بتشوف الفرق.'
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Play size={11} fill="white" />
                <span>{lang === 'ar' ? 'تجربة النطق البشري الطبيعي 🌸' : 'Audition Human Prosody 🌸'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onUpdateProsodySettings) onUpdateProsodySettings({ enabled: false });
                  onTestSpeech(
                    'يا هلا وغلا بكل المنضمين معنا اليوم! سؤالك صيدلانياً في الصميم، خذ هذه النصيحة وطبقها وبإذن الله بتشوف الفرق.'
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-all border border-slate-700 active:scale-95 cursor-pointer"
              >
                <RotateCcw size={11} />
                <span>{lang === 'ar' ? 'النطق الآلي التقليدي (للمقارنة) 🤖' : 'Robotic Baseline (Compare) 🤖'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2.3 ElevenLabs & Managed Voice Engine Switcher */}
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-white">
                {lang === 'ar' ? 'محرك الصوت المزدوج: ElevenLabs مع النسخ الاحتياطي التلقائي' : 'Dual Voice Engine: ElevenLabs + Managed TTS Fallback'}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              {elevenLabsKey ? 'ElevenLabs Active' : 'Managed Gemini TTS (Active & Free)'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-slate-300 block mb-1 font-semibold text-[11px]">
                {lang === 'ar' ? 'مفتاح ElevenLabs API (اختياري):' : 'ElevenLabs API Key (Optional):'}
              </label>
              <input
                type="password"
                value={elevenLabsKey}
                onChange={(e) => onUpdateElevenLabsKey && onUpdateElevenLabsKey(e.target.value)}
                placeholder="xi-api-key (يعمل مباشرة عند إدخاله)"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-600 font-mono"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold text-[11px]">
                {lang === 'ar' ? 'معرّف الصوت (Voice ID):' : 'Voice ID:'}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={elevenLabsVoiceId}
                  onChange={(e) => onUpdateElevenLabsVoiceId && onUpdateElevenLabsVoiceId(e.target.value)}
                  placeholder="Voice ID"
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
                <select
                  onChange={(e) => onUpdateElevenLabsVoiceId && onUpdateElevenLabsVoiceId(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-300"
                >
                  <option value="21m00Tcm4TlvDq8ikWAM">فصحى ناعمة (Rachel)</option>
                  <option value="EXAVITQu4vr4xnSDxMaL">حيوية ومرحة (Bella)</option>
                  <option value="AZnzlk1XvdvUeBnXmlld">إعلامية قوية (Domi)</option>
                </select>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/60 p-2 rounded-lg border border-slate-800">
            {lang === 'ar'
              ? '💡 في حال لم يتم إدخال مفتاح ElevenLabs أو انتهاء الرصيد، يتحول النظام فوراً وبشكل تلقائي غير مرئي للمشاهدين إلى محرك الذكاء الاصطناعي المدار مجاناً (Managed Gemini 3.8 Flash Lite TTS).'
              : '💡 When ElevenLabs is unavailable or unconfigured, the platform automatically falls back to Managed Gemini 3.8 Flash Lite TTS seamlessly.'}
          </p>
        </div>

        {/* 2.4 Live Audio Testing Studio (اختبار الصوت الفوري) */}
        <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Play size={13} className="text-emerald-400 fill-emerald-400" />
              <span>{lang === 'ar' ? 'اختبار الصوت والنطق الفوري للمضيفة:' : 'Live Voice Audition & Testing:'}</span>
            </span>
            <span className="text-[11px] text-slate-400">
              {lang === 'ar' ? 'اختبر النطق بأي نص مخصص أو عبارة جاهزة' : 'Audition custom sentences aloud'}
            </span>
          </div>

          {/* Custom Arabic Text Box for Audition */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customTestPhrase}
              onChange={(e) => setCustomTestPhrase(e.target.value)}
              placeholder="اكتب أي نص عربي هنا لاختبار نبرة الصوت فورياً..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-sans"
              dir="rtl"
            />
            <button
              type="button"
              disabled={!customTestPhrase.trim()}
              onClick={() => onTestSpeech(customTestPhrase.trim())}
              className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Play size={12} fill="white" />
              <span>{lang === 'ar' ? 'نطق النص المباشر 🔊' : 'Test Speech 🔊'}</span>
            </button>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-slate-800/80">
            <span className="text-xs text-slate-400 font-semibold">
              {lang === 'ar' ? 'عينات جاهزة:' : 'Presets:'}
            </span>
            {sampleTestPhrases.map((phrase, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onTestSpeech(phrase)}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs px-3 py-1.5 rounded-lg border border-slate-800 transition-all active:scale-95 cursor-pointer"
              >
                <Play size={10} fill="currentColor" />
                <span className="truncate max-w-[200px]" dir="rtl">{phrase}</span>
              </button>
            ))}
          </div>

          {/* Real-time Dynamic Spectrum Analyzer Visualizer */}
          <AudioSpectrumVisualizer
            isSpeaking={isSpeaking}
            audioLevel={audioLevel}
            onTestPhrase={onTestSpeech}
            lang={lang}
          />
        </div>
      </div>

      {/* 3. Studio Background & Lighting Studio */}
      <div className="pt-4 border-t border-slate-800">
        <div className="flex items-center gap-2 mb-3">
          <Palette size={16} className="text-purple-400" />
          <h3 className="text-white font-bold text-sm">
            {lang === 'ar' ? 'خلفية الاستوديو والإضاءة السينمائية' : 'Studio Background & Cinematic Lighting'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Background Selection */}
          <div className="space-y-2">
            <span className="text-xs text-slate-400 font-semibold">
              {lang === 'ar' ? 'بيئة البث المباشر (Background)' : 'Stream Environment'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {backgrounds.map((bg) => {
                const isSelected = currentPersona.backgroundPreset === bg.id;
                return (
                  <button
                    key={bg.id}
                    onClick={() => onUpdatePersona({ backgroundPreset: bg.id as any })}
                    className={`p-2.5 rounded-xl border text-xs text-center transition-all ${
                      isSelected
                        ? 'bg-purple-950/50 border-purple-400 text-purple-200 font-bold shadow-sm'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang === 'ar' ? bg.labelAr : bg.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lighting Selection */}
          <div className="space-y-2">
            <span className="text-xs text-slate-400 font-semibold">
              {lang === 'ar' ? 'طيف الإضاءة والظلال (Lighting Mood)' : 'Lighting Atmosphere'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {lightings.map((lt) => {
                const isSelected = currentPersona.lightingMood === lt.id;
                return (
                  <button
                    key={lt.id}
                    onClick={() => onUpdatePersona({ lightingMood: lt.id as any })}
                    className={`p-2.5 rounded-xl border text-xs text-center transition-all ${
                      isSelected
                        ? 'bg-cyan-950/50 border-cyan-400 text-cyan-200 font-bold shadow-sm'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang === 'ar' ? lt.labelAr : lt.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Facial Expressions & Emotion Override */}
      <div className="pt-4 border-t border-slate-800">
        <div className="flex items-center gap-2 mb-3">
          <Smile size={16} className="text-amber-400" />
          <h3 className="text-white font-bold text-sm">
            {lang === 'ar' ? 'تعبيرات الوجه وإيماءات التفاعل' : 'Facial Expressions & Mood Override'}
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {emotions.map((em) => {
            const isSelected = currentEmotion === em.id;
            return (
              <button
                key={em.id}
                onClick={() => onChangeEmotion(em.id)}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                  isSelected
                    ? 'bg-amber-950/50 border-amber-400 text-amber-200 font-bold shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-lg">{em.icon}</span>
                <span className="text-[11px]">{lang === 'ar' ? em.labelAr : em.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. 5-SECOND MIC & VOICE ENGINE CLARITY CHECK MODAL */}
      <VoiceClarityCheckModal
        isOpen={isClarityModalOpen}
        onClose={() => setIsClarityModalOpen(false)}
        currentPersona={currentPersona}
        elevenLabsKey={elevenLabsKey}
        elevenLabsVoiceId={elevenLabsVoiceId}
        onPlayVoiceEngine={onTestSpeech}
        lang={lang}
      />

      {/* 6. DEDICATED VoiceTestRecorder MODAL (MediaRecorder API 5s) */}
      <VoiceTestRecorder
        isOpen={isVoiceTestRecorderOpen}
        onClose={() => setIsVoiceTestRecorderOpen(false)}
        currentPersona={currentPersona}
        elevenLabsKey={elevenLabsKey}
        elevenLabsVoiceId={elevenLabsVoiceId}
        onPlayVoiceEngine={onTestSpeech}
        lang={lang}
      />
    </div>
  );
};
