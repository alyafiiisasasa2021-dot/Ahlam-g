import React, { useEffect, useRef, useState } from 'react';
import { Persona, VisemeType, EmotionType, CommentItem } from '../types';
import {
  Sparkles,
  Heart,
  Gift,
  Radio,
  Volume2,
  ShieldCheck,
  Eye,
  Mic,
  Zap,
  Smile,
  Check,
  Keyboard,
  ChevronDown,
  ChevronUp,
  Camera,
  Image as ImageIcon,
} from 'lucide-react';
import { LipSyncCanvas, LipSyncCalibration } from './LipSyncCanvas';

interface AvatarCanvasProps {
  persona: Persona;
  currentEmotion: EmotionType;
  isSpeaking: boolean;
  audioLevel: number;
  viseme: VisemeType;
  mouthOpenRatio: number;
  viewerCount: number;
  totalLikes: number;
  activeComment?: CommentItem | null;
  latestGift?: { username: string; giftName: string; count: number } | null;
  isLive: boolean;
  isPaused: boolean;
  isAutonomous: boolean;
  onTapScreen?: () => void;
  lang?: 'ar' | 'en';
  lipCalibration?: Partial<LipSyncCalibration>;
  showLipGuides?: boolean;
  currentSpokenText?: string;
  onTriggerQuickAction?: (actionId: 'wave' | 'laugh' | 'nod' | 'cheer' | 'heart') => void;
  onChangeEmotion?: (emotion: EmotionType) => void;
  onInterveneSpeech?: (phrase: string, emotion: EmotionType) => void;
  onOpenImageReplacementModal?: () => void;
  pipOverlay?: {
    enabled: boolean;
    imageUrl: string;
    title: string;
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  };
  onClosePipOverlay?: () => void;
}

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  persona,
  currentEmotion,
  isSpeaking,
  audioLevel,
  viseme,
  mouthOpenRatio,
  viewerCount,
  totalLikes,
  activeComment,
  latestGift,
  isLive,
  isPaused,
  isAutonomous,
  onTapScreen,
  lang = 'ar',
  lipCalibration,
  showLipGuides = false,
  currentSpokenText = '',
  onTriggerQuickAction,
  onChangeEmotion,
  onInterveneSpeech,
  onOpenImageReplacementModal,
  pipOverlay,
  onClosePipOverlay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Micro-motion state
  const [blink, setBlink] = useState(false);
  const [gazeX, setGazeX] = useState(0);
  const [gazeY, setGazeY] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState<Array<{ id: number; x: number; y: number; color: string }>>([]);

  // Quick Actions Floating Menu State
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [activeGesture, setActiveGesture] = useState<string | null>(null);

  // Floating Emotion Hotkeys Control Panel State
  const [isEmotionPanelOpen, setIsEmotionPanelOpen] = useState(false);
  const [autoInterveneVoice, setAutoInterveneVoice] = useState(false);
  const [emotionFeedbackToast, setEmotionFeedbackToast] = useState<{
    text: string;
    icon: string;
    keyNumber: string;
  } | null>(null);

  // Emotion Hotkeys Definitions
  const emotionHotkeysList: Array<{
    id: EmotionType;
    keyNumber: string;
    labelAr: string;
    labelEn: string;
    icon: string;
    badge: string;
    colorClasses: string;
    intervenePhrase: string;
  }> = [
    {
      id: 'joyful',
      keyNumber: '1',
      labelAr: 'مبهجة وسعيدة',
      labelEn: 'Joyful',
      icon: '😄',
      badge: 'ابتسامة وإشراق',
      colorClasses: 'from-amber-500/20 to-yellow-500/10 text-amber-300 border-amber-400/40 hover:border-amber-400',
      intervenePhrase: 'يا هلا وسعادة بكل المتابعين! أسعدتم قلبي بوجودكم وتفاعلكم الرائع اليوم!',
    },
    {
      id: 'serious',
      keyNumber: '2',
      labelAr: 'جادة ورزينة',
      labelEn: 'Serious',
      icon: '🧐',
      badge: 'تركيز ومصداقية',
      colorClasses: 'from-sky-500/20 to-blue-500/10 text-sky-300 border-sky-400/40 hover:border-sky-400',
      intervenePhrase: 'دعونا نركز في هذه النقطة الجوهرية لأنها مهمة جداً وتحتاج اهتمامنا.',
    },
    {
      id: 'encouraging',
      keyNumber: '3',
      labelAr: 'مشجعة ومحفزة',
      labelEn: 'Encouraging',
      icon: '🔥',
      badge: 'حماس وتشجيع',
      colorClasses: 'from-rose-500/20 to-orange-500/10 text-rose-300 border-rose-400/40 hover:border-rose-400',
      intervenePhrase: 'أنتم رائعون ومبدعون جداً! استمروا ولا تتوقفوا، النجاح خطوة بخطوة!',
    },
    {
      id: 'thinking',
      keyNumber: '4',
      labelAr: 'مفكرة ومحللة',
      labelEn: 'Thinking',
      icon: '🤔',
      badge: 'تأمل واستماع',
      colorClasses: 'from-indigo-500/20 to-purple-500/10 text-indigo-300 border-indigo-400/40 hover:border-indigo-400',
      intervenePhrase: 'سؤال عميق ومثير للاهتمام، دعوني أتأمل في أفضل زاوية للإجابة عليه بدقة.',
    },
    {
      id: 'grateful',
      keyNumber: '5',
      labelAr: 'ممتنة وشاكرة',
      labelEn: 'Grateful',
      icon: '🙏',
      badge: 'تقدير وامتنان',
      colorClasses: 'from-emerald-500/20 to-teal-500/10 text-emerald-300 border-emerald-400/40 hover:border-emerald-400',
      intervenePhrase: 'شكراً جزيلاً من كل قلبي على هذا الدعم والوفاء والكلمات الطيبة.',
    },
    {
      id: 'calm',
      keyNumber: '6',
      labelAr: 'هادئة ورزينة',
      labelEn: 'Calm',
      icon: '🌿',
      badge: 'سكينة وهدوء',
      colorClasses: 'from-teal-500/20 to-emerald-500/10 text-teal-300 border-teal-400/40 hover:border-teal-400',
      intervenePhrase: 'الهدوء والسكينة هما سر التركيز وراحة البال، استمتعوا بكل لحظة.',
    },
    {
      id: 'witty',
      keyNumber: '7',
      labelAr: 'ذكية ومرحة',
      labelEn: 'Witty',
      icon: '✨',
      badge: 'سرعة بديهة',
      colorClasses: 'from-fuchsia-500/20 to-pink-500/10 text-fuchsia-300 border-fuchsia-400/40 hover:border-fuchsia-400',
      intervenePhrase: 'ههههه تعليق في الصميم! سرعة بديهتكم وتفاعلكم يعجبني جداً!',
    },
    {
      id: 'friendly',
      keyNumber: '8',
      labelAr: 'بشوشة وودودة',
      labelEn: 'Friendly',
      icon: '😊',
      badge: 'عفوية وترحيب',
      colorClasses: 'from-pink-500/20 to-rose-500/10 text-pink-300 border-pink-400/40 hover:border-pink-400',
      intervenePhrase: 'أهلاً ومرحباً بكم جميعاً في بثنا المباشر! منورين الشاشة دائماً.',
    },
  ];

  const handleSwitchEmotion = (
    emotionId: EmotionType,
    labelAr: string,
    icon: string,
    keyNumber: string,
    phrase?: string
  ) => {
    if (onChangeEmotion) {
      onChangeEmotion(emotionId);
    }
    setEmotionFeedbackToast({
      text: `${lang === 'ar' ? 'تم تحويل المشاعر إلى' : 'Switched to'}: ${labelAr}`,
      icon,
      keyNumber,
    });
    setTimeout(() => {
      setEmotionFeedbackToast(null);
    }, 2200);

    if (autoInterveneVoice && onInterveneSpeech && phrase) {
      onInterveneSpeech(phrase, emotionId);
    }
  };

  // Keyboard Hotkeys 1 through 8 Listener for Manual Operator Intervention
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not capture if typing in input, textarea, or contentEditable
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const match = emotionHotkeysList.find((item) => item.keyNumber === e.key);
      if (match) {
        e.preventDefault();
        handleSwitchEmotion(
          match.id,
          match.labelAr,
          match.icon,
          match.keyNumber,
          match.intervenePhrase
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onChangeEmotion, autoInterveneVoice, onInterveneSpeech]);

  const handleTriggerAction = (actionId: 'wave' | 'laugh' | 'nod' | 'cheer' | 'heart') => {
    setIsQuickActionsOpen(false);

    let gestureLabel = '';
    switch (actionId) {
      case 'wave':
        gestureLabel = lang === 'ar' ? '👋 لوّحي باليد (Wave)' : '👋 Wave Interaction';
        setGazeX(6);
        setTimeout(() => setGazeX(-4), 250);
        setTimeout(() => setGazeX(0), 600);
        break;
      case 'laugh':
        gestureLabel = lang === 'ar' ? '😄 ضحكة عفوية (Laugh)' : '😄 Playful Laugh';
        setGazeY(-4);
        setTimeout(() => setGazeY(2), 200);
        setTimeout(() => setGazeY(0), 500);
        break;
      case 'nod':
        gestureLabel = lang === 'ar' ? '🤝 إيماءة موافقة (Nod)' : '🤝 Agreement Nod';
        setGazeY(5);
        setTimeout(() => setGazeY(-3), 200);
        setTimeout(() => setGazeY(4), 400);
        setTimeout(() => setGazeY(0), 650);
        break;
      case 'cheer':
        gestureLabel = lang === 'ar' ? '✨ تحميس البث (Cheer)' : '✨ High Energy Cheer';
        break;
      case 'heart':
        gestureLabel = lang === 'ar' ? '💖 إمطار قلوب ومحبة' : '💖 Heart Shower';
        const colors = ['#FF2D55', '#FF375F', '#FF9F0A', '#BF5AF2', '#0A84FF'];
        const extraHearts = Array.from({ length: 14 }).map((_, i) => ({
          id: Date.now() + i + Math.random(),
          x: 20 + Math.random() * 60,
          y: 85 - Math.random() * 20,
          color: colors[i % colors.length],
        }));
        setFloatingHearts((prev) => [...prev.slice(-20), ...extraHearts]);
        break;
    }

    setActiveGesture(gestureLabel);
    setTimeout(() => {
      setActiveGesture(null);
    }, 2800);

    if (onTriggerQuickAction) {
      onTriggerQuickAction(actionId);
    }
  };

  // Video playback controller (for adopted video host Ahlam)
  useEffect(() => {
    if (videoRef.current) {
      if (isPaused) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
        videoRef.current.playbackRate = isSpeaking ? 1.05 : 0.95;
      }
    }
  }, [isPaused, isSpeaking, persona.videoUrl]);

  // Blinking loop (natural intervals)
  useEffect(() => {
    let timeoutId: any;
    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 3500;
      timeoutId = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 140);
        // Occasionally dart gaze
        if (Math.random() > 0.4) {
          setGazeX((Math.random() - 0.5) * 8);
          setGazeY((Math.random() - 0.5) * 4);
        }
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Floating hearts generator for TikTok live aesthetic
  useEffect(() => {
    if (!isLive || isPaused) return;
    const interval = setInterval(() => {
      const colors = ['#FF2D55', '#FF375F', '#FF6482', '#FF9F0A', '#BF5AF2', '#0A84FF'];
      const newHeart = {
        id: Date.now() + Math.random(),
        x: 65 + Math.random() * 25,
        y: 85,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
      setFloatingHearts((prev) => [...prev.slice(-12), newHeart]);
    }, 1200);

    return () => clearInterval(interval);
  }, [isLive, isPaused]);

  // Handle tap on screen
  const handleScreenClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const colors = ['#FF2D55', '#FF375F', '#FF9F0A'];
    setFloatingHearts((prev) => [
      ...prev.slice(-15),
      { id: Date.now(), x, y, color: colors[Math.floor(Math.random() * colors.length)] },
    ]);
    if (onTapScreen) onTapScreen();
  };

  // Compute mouth geometry dynamically based on viseme and audio level
  const getMouthParameters = () => {
    const vol = Math.min(1.0, Math.max(0.05, mouthOpenRatio * 1.2));
    let height = 4;
    let width = 24;
    let roundness = 2;
    let teethVisible = false;
    let tongueVisible = false;

    switch (viseme) {
      case 'AA':
        height = 14 + vol * 16;
        width = 24 + vol * 6;
        roundness = 12;
        teethVisible = true;
        tongueVisible = true;
        break;
      case 'EE':
        height = 7 + vol * 8;
        width = 30 + vol * 8;
        roundness = 6;
        teethVisible = true;
        break;
      case 'OH':
        height = 18 + vol * 14;
        width = 18 + vol * 6;
        roundness = 16;
        teethVisible = true;
        break;
      case 'OO':
        height = 11 + vol * 8;
        width = 12 + vol * 4;
        roundness = 10;
        break;
      case 'MM':
        height = 2;
        width = 22;
        roundness = 2;
        break;
      case 'TH':
        height = 6 + vol * 7;
        width = 24;
        teethVisible = true;
        break;
      case 'REST':
      default:
        height =
          currentEmotion === 'joyful' ||
          currentEmotion === 'encouraging' ||
          currentEmotion === 'friendly' ||
          currentEmotion === 'grateful'
            ? 4.5
            : currentEmotion === 'serious'
            ? 2.5
            : 3;
        width = currentEmotion === 'serious' ? 20 : 22;
        roundness = 4;
        break;
    }

    return { height, width, roundness, teethVisible, tongueVisible };
  };

  const mouth = getMouthParameters();

  // Eyebrow and smile adjustment by emotion
  const getEmotionOffsets = () => {
    switch (currentEmotion) {
      case 'joyful':
        return { browY: -5, smileCurve: 8, tilt: -2 };
      case 'serious':
        return { browY: 2, smileCurve: -1, tilt: 0 };
      case 'encouraging':
        return { browY: -4, smileCurve: 7, tilt: 2 };
      case 'enthusiastic':
      case 'grateful':
        return { browY: -4, smileCurve: 6, tilt: -1.5 };
      case 'thinking':
        return { browY: -1, smileCurve: 0, tilt: 3 };
      case 'witty':
        return { browY: -2, smileCurve: 4, tilt: 2 };
      case 'calm':
        return { browY: 0, smileCurve: 2, tilt: 0 };
      default:
        return { browY: 0, smileCurve: 3, tilt: 0 };
    }
  };

  const emotionOffsets = getEmotionOffsets();

  // Background styling
  const renderBackground = () => {
    switch (persona.backgroundPreset) {
      case 'dubai_skyline':
        return (
          <div className="absolute inset-0 bg-slate-950 overflow-hidden">
            {/* Dark luxury city night skyline with glowing towers */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-indigo-950/40" />
            <div className="absolute bottom-0 left-0 right-0 h-96 opacity-35 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-500/20 via-sky-600/10 to-transparent" />
            {/* Architectural light beams */}
            <div className="absolute -top-20 left-1/4 w-32 h-[120%] bg-gradient-to-b from-sky-400/15 via-transparent to-transparent rotate-12 blur-2xl" />
            <div className="absolute -top-20 right-1/4 w-40 h-[120%] bg-gradient-to-b from-amber-400/10 via-transparent to-transparent -rotate-12 blur-2xl" />
            {/* Hexagon tech grid overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
          </div>
        );
      case 'arabesque_lounge':
        return (
          <div className="absolute inset-0 bg-stone-950 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-amber-950/30 to-stone-900" />
            {/* Geometric Mashrabiya patterns */}
            <div
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage: `radial-gradient(circle at 50% 50%, #f59e0b 1.5px, transparent 2px), radial-gradient(circle at 0% 0%, #d97706 1px, transparent 1.5px)`,
                backgroundSize: '36px 36px',
              }}
            />
            {/* Warm glowing lanterns */}
            <div className="absolute top-12 left-10 w-44 h-44 rounded-full bg-amber-500/20 blur-3xl" />
            <div className="absolute top-20 right-10 w-48 h-48 rounded-full bg-orange-600/20 blur-3xl" />
          </div>
        );
      case 'cyber_neon':
        return (
          <div className="absolute inset-0 bg-neutral-950 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-purple-950/40 to-slate-950" />
            {/* Neon RGB tube glow */}
            <div className="absolute top-0 left-6 w-2 h-full bg-cyan-400/40 blur-md shadow-[0_0_30px_#22d3ee]" />
            <div className="absolute top-0 right-6 w-2 h-full bg-pink-500/40 blur-md shadow-[0_0_30px_#ec4899]" />
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-purple-600/20 blur-3xl" />
          </div>
        );
      case 'chroma_green':
        return (
          <div className="absolute inset-0 bg-[#00FF00] flex items-center justify-center">
            <div className="text-[#003300]/30 font-mono text-xs uppercase tracking-widest font-bold">
              OBS Chroma Key Ready (Green #00FF00)
            </div>
          </div>
        );
      case 'studio_clean':
      default:
        return (
          <div className="absolute inset-0 bg-slate-900 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950" />
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl" />
            <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-slate-950 to-transparent" />
          </div>
        );
    }
  };

  // Lighting rim color
  const getLightingFilter = () => {
    switch (persona.lightingMood) {
      case 'warm_golden':
        return 'drop-shadow(0 0 24px rgba(245, 158, 11, 0.25))';
      case 'cyber_cyan':
        return 'drop-shadow(0 0 24px rgba(56, 189, 248, 0.3))';
      case 'sunset_glow':
        return 'drop-shadow(0 0 24px rgba(244, 63, 94, 0.28))';
      default:
        return 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.15))';
    }
  };

  return (
    <div
      onClick={handleScreenClick}
      className="relative w-full h-full select-none cursor-pointer overflow-hidden flex flex-col justify-between"
      style={{ aspectRatio: '9/16' }}
    >
      {/* 1. Studio Background Layer */}
      {renderBackground()}

      {/* 2. Realistic Female Virtual Host Layer (Live Video Stream or SVG Vector Rig) */}
      {persona.videoUrl ? (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <video
            ref={videoRef}
            src={persona.videoUrl}
            poster={persona.posterUrl}
            autoPlay
            loop
            muted
            playsInline
            className={`w-full h-full object-cover transition-all duration-700 ${
              isSpeaking
                ? 'scale-[1.018] contrast-[1.03] brightness-[1.03]'
                : 'scale-100 contrast-100 brightness-100'
            }`}
          />
          {/* Subtle live studio lighting matching persona */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-soft-light opacity-30"
            style={{
              background:
                persona.lightingMood === 'warm_golden'
                  ? 'radial-gradient(circle at 50% 25%, #f59e0b, transparent 65%)'
                  : 'radial-gradient(circle at 50% 25%, #38bdf8, transparent 65%)',
            }}
          />
          {/* Real-time Dynamic Lip-Sync Viseme Overlay for Ahlam Video */}
          <LipSyncCanvas
            isSpeaking={isSpeaking}
            audioLevel={audioLevel}
            viseme={viseme}
            mouthOpenRatio={mouthOpenRatio}
            calibration={lipCalibration}
            showCalibrationGuides={showLipGuides}
          />

          {/* Vignette for TikTok live broadcast HUD readability */}
          <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
        </div>
      ) : persona.imageUrl ? (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <img
            src={persona.imageUrl}
            alt={persona.nameArabic}
            className={`w-full h-full object-cover object-top transition-transform duration-500`}
            style={{
              transform: `translate(${gazeX * 0.2}px, ${gazeY * 0.2}px) scale(${isSpeaking ? 1.015 : 1})`,
            }}
          />
          {/* Studio depth lighting & soft vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none" />

          {/* Real-time Dynamic Lip-Sync Viseme Overlay on Photographic Portrait */}
          <LipSyncCanvas
            isSpeaking={isSpeaking}
            audioLevel={audioLevel}
            viseme={viseme}
            mouthOpenRatio={mouthOpenRatio}
            calibration={lipCalibration || { posX: 50.0, posY: 44.0, scaleX: 1.05, scaleY: 1.0, lipColor: '#c85e68' }}
            showCalibrationGuides={showLipGuides}
          />

          {/* Vignette for TikTok live broadcast HUD readability */}
          <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
        </div>
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-500"
          style={{
            filter: getLightingFilter(),
            transform: `translate(${gazeX * 0.3}px, ${gazeY * 0.3}px) rotate(${emotionOffsets.tilt}deg)`,
          }}
        >
          <svg
            viewBox="0 0 400 700"
            className="w-full h-full max-h-[92%] object-contain mt-12 transition-all duration-300"
          >
          <defs>
            {/* Skin Tone Gradient */}
            <radialGradient id="faceGrad" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#fae0d4" />
              <stop offset="65%" stopColor="#f3c9b7" />
              <stop offset="100%" stopColor="#deb09d" />
            </radialGradient>

            {/* Cheek Blush */}
            <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(244, 63, 94, 0.28)" />
              <stop offset="100%" stopColor="rgba(244, 63, 94, 0)" />
            </radialGradient>

            {/* Dark Hair Waves */}
            <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1815" />
              <stop offset="45%" stopColor="#2b1f1a" />
              <stop offset="85%" stopColor="#181311" />
              <stop offset="100%" stopColor="#0f0b09" />
            </linearGradient>

            {/* Hair Highlight */}
            <linearGradient id="hairSheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>

            {/* Eyes Hazel/Amber Grad */}
            <radialGradient id="irisGrad" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#935728" />
              <stop offset="60%" stopColor="#5c3414" />
              <stop offset="100%" stopColor="#231307" />
            </radialGradient>

            {/* Wardrobe Fabric Gradients */}
            <linearGradient id="blazerGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>

            <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          {/* Torso & Wardrobe (Subtle breathing oscillation) */}
          <g
            className="transition-transform duration-700 ease-in-out"
            style={{
              transform: isSpeaking ? `scaleY(1.008)` : `scaleY(1)`,
              transformOrigin: '200px 650px',
            }}
          >
            {/* Shoulder silhouette */}
            <path
              d="M 120 440 C 120 400, 150 365, 200 365 C 250 365, 280 400, 280 440 L 320 620 L 80 620 Z"
              fill="url(#blazerGrad)"
            />

            {/* Neck */}
            <path
              d="M 175 320 L 175 385 C 175 405, 225 405, 225 385 L 225 320 Z"
              fill="#ebd0c2"
            />
            {/* Neck Shadow */}
            <path
              d="M 175 320 C 185 345, 215 345, 225 320 L 225 338 C 215 352, 185 352, 175 338 Z"
              fill="#d1a693"
              opacity="0.6"
            />

            {/* Collar & Couture Detailing */}
            {persona.avatarTheme === 'arabesque_warm' ? (
              // Abaya with Gold Geometric Lapel
              <g>
                <path d="M 160 380 L 200 480 L 240 380" stroke="url(#goldTrim)" strokeWidth="4" fill="none" />
                <path d="M 198 480 L 198 620" stroke="url(#goldTrim)" strokeWidth="3" />
                <circle cx="200" cy="425" r="4" fill="#fbbf24" />
                <circle cx="200" cy="460" r="4" fill="#fbbf24" />
              </g>
            ) : persona.avatarTheme === 'cyber_rgb' ? (
              // Cyber Streamer Jacket with glowing teal trim
              <g>
                <path d="M 155 380 L 200 490 L 245 380" stroke="#06b6d4" strokeWidth="3" fill="none" />
                <circle cx="200" cy="440" r="6" fill="#a855f7" className="animate-pulse" />
              </g>
            ) : (
              // Clean Modern Blazer
              <g>
                <path d="M 150 380 L 200 470 L 250 380" stroke="#334155" strokeWidth="3" fill="none" />
                <polygon points="175,370 200,430 225,370" fill="#f8fafc" opacity="0.9" />
              </g>
            )}
          </g>

          {/* Back Hair Volume */}
          <path
            d="M 120 180 C 90 230, 95 380, 130 420 C 145 390, 150 280, 160 220 C 190 130, 210 130, 240 220 C 250 280, 255 390, 270 420 C 305 380, 310 230, 280 180 C 255 120, 145 120, 120 180 Z"
            fill="url(#hairGrad)"
          />

          {/* Head & Face Contour */}
          <g transform={`translate(${gazeX * 0.1}, ${gazeY * 0.1})`}>
            {/* Elegant Jaw & Chin shape */}
            <path
              d="M 145 200 C 140 260, 150 310, 175 338 C 188 352, 212 352, 225 338 C 250 310, 260 260, 255 200 C 250 145, 150 145, 145 200 Z"
              fill="url(#faceGrad)"
            />

            {/* Soft Cheeks Blush */}
            <ellipse cx="160" cy="265" rx="16" ry="10" fill="url(#blushGrad)" />
            <ellipse cx="240" cy="265" rx="16" ry="10" fill="url(#blushGrad)" />

            {/* Nose Bridge & Tip */}
            <path
              d="M 200 225 L 198 258 C 195 264, 205 264, 202 258 Z"
              stroke="#cca18e"
              strokeWidth="2"
              fill="#deb09d"
              strokeLinecap="round"
            />
            {/* Nose highlight */}
            <ellipse cx="200" cy="261" rx="2.5" ry="1.5" fill="#ffffff" opacity="0.45" />

            {/* Left Eye */}
            <g transform={`translate(168, 230)`}>
              {/* Eye contour */}
              <path
                d="M -16 0 C -10 -8, 10 -8, 16 0 C 10 7, -10 7, -16 0 Z"
                fill="#ffffff"
                stroke="#2b1a13"
                strokeWidth="1.5"
              />
              {/* Eyelashes line */}
              <path d="M -17 -1 C -10 -9, 10 -9, 17 -1" stroke="#120c08" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              {/* Iris */}
              {!blink && (
                <g transform={`translate(${gazeX}, ${gazeY})`}>
                  <circle cx="0" cy="0" r="6.5" fill="url(#irisGrad)" />
                  <circle cx="0" cy="0" r="3.2" fill="#080402" />
                  {/* Catchlight */}
                  <circle cx="-2" cy="-2" r="1.5" fill="#ffffff" />
                  <circle cx="2" cy="2" r="0.8" fill="#ffffff" opacity="0.7" />
                </g>
              )}
              {/* Eyelid closure on blink */}
              {blink && (
                <path d="M -16 0 C -10 4, 10 4, 16 0" stroke="#2b1a13" strokeWidth="3" fill="#e2b8a5" />
              )}
            </g>

            {/* Right Eye */}
            <g transform={`translate(232, 230)`}>
              <path
                d="M -16 0 C -10 -8, 10 -8, 16 0 C 10 7, -10 7, -16 0 Z"
                fill="#ffffff"
                stroke="#2b1a13"
                strokeWidth="1.5"
              />
              <path d="M -17 -1 C -10 -9, 10 -9, 17 -1" stroke="#120c08" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              {!blink && (
                <g transform={`translate(${gazeX}, ${gazeY})`}>
                  <circle cx="0" cy="0" r="6.5" fill="url(#irisGrad)" />
                  <circle cx="0" cy="0" r="3.2" fill="#080402" />
                  <circle cx="-2" cy="-2" r="1.5" fill="#ffffff" />
                  <circle cx="2" cy="2" r="0.8" fill="#ffffff" opacity="0.7" />
                </g>
              )}
              {blink && (
                <path d="M -16 0 C -10 4, 10 4, 16 0" stroke="#2b1a13" strokeWidth="3" fill="#e2b8a5" />
              )}
            </g>

            {/* Eyebrows (reactive to emotion) */}
            <path
              d="M 150 216 C 160 210, 175 210, 185 216"
              stroke="#2c1a12"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              style={{ transform: `translateY(${emotionOffsets.browY}px)` }}
            />
            <path
              d="M 215 216 C 225 210, 240 210, 250 216"
              stroke="#2c1a12"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              style={{ transform: `translateY(${emotionOffsets.browY}px)` }}
            />

            {/* Mouth with Real-time Lip-Sync Viseme Morphing */}
            <g transform={`translate(200, 298)`}>
              {/* Mouth Cavity */}
              <ellipse
                cx="0"
                cy="0"
                rx={mouth.width / 2}
                ry={mouth.height / 2}
                fill={mouth.height > 6 ? '#54151a' : '#c26569'}
                stroke="#94373c"
                strokeWidth="1.2"
              />

              {/* Teeth */}
              {mouth.teethVisible && (
                <path
                  d={`M -${mouth.width * 0.35} -${mouth.height * 0.15} Q 0 -${mouth.height * 0.35} ${mouth.width * 0.35} -${mouth.height * 0.15} L ${mouth.width * 0.3} 1 Q 0 2 -${mouth.width * 0.3} 1 Z`}
                  fill="#fefefe"
                  opacity="0.95"
                />
              )}

              {/* Tongue */}
              {mouth.tongueVisible && (
                <ellipse
                  cx="0"
                  cy={mouth.height * 0.25}
                  rx={mouth.width * 0.28}
                  ry={mouth.height * 0.22}
                  fill="#df646e"
                />
              )}

              {/* Upper Lip Shading */}
              <path
                d={`M -${mouth.width / 2 + 2} -1 Q -${mouth.width * 0.25} -${3 + emotionOffsets.smileCurve * 0.3} 0 -1 Q ${mouth.width * 0.25} -${3 + emotionOffsets.smileCurve * 0.3} ${mouth.width / 2 + 2} -1 Q 0 1 -${mouth.width / 2 + 2} -1`}
                fill="#d9686e"
              />

              {/* Lower Lip Plump */}
              <path
                d={`M -${mouth.width / 2} 1 Q 0 ${mouth.height / 2 + 4} ${mouth.width / 2} 1 Q 0 ${mouth.height / 2 + 1} -${mouth.width / 2} 1`}
                fill="#e47f85"
              />

              {/* Gloss Highlight on lower lip */}
              <ellipse
                cx="0"
                cy={mouth.height / 2 + 1.5}
                rx={mouth.width * 0.22}
                ry="1.2"
                fill="#ffffff"
                opacity="0.5"
              />
            </g>
          </g>

          {/* Front Hair Strands & Bangs */}
          <g>
            {persona.avatarTheme === 'cyber_rgb' ? (
              // Cyber bangs with purple accent
              <g>
                <path
                  d="M 140 180 C 150 140, 200 135, 260 170 C 240 180, 200 175, 175 190 C 160 195, 145 220, 140 180 Z"
                  fill="url(#hairGrad)"
                />
                <path
                  d="M 145 195 C 155 240, 140 280, 135 310"
                  stroke="#c084fc"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Gaming Headset */}
                <path
                  d="M 135 220 C 130 160, 270 160, 265 220"
                  stroke="#1e293b"
                  strokeWidth="12"
                  fill="none"
                />
                <ellipse cx="134" cy="225" rx="8" ry="16" fill="#06b6d4" className="animate-pulse" />
                <ellipse cx="266" cy="225" rx="8" ry="16" fill="#ec4899" className="animate-pulse" />
              </g>
            ) : (
              // Natural lustrous brunette waves
              <g>
                <path
                  d="M 130 180 C 145 125, 255 125, 270 180 C 255 195, 235 170, 200 170 C 165 170, 145 195, 130 180 Z"
                  fill="url(#hairGrad)"
                />
                {/* Flowing side locks framing face */}
                <path
                  d="M 135 180 C 125 240, 130 320, 145 380 C 152 350, 148 260, 145 200 Z"
                  fill="url(#hairGrad)"
                />
                <path
                  d="M 265 180 C 275 240, 270 320, 255 380 C 248 350, 252 260, 255 200 Z"
                  fill="url(#hairGrad)"
                />
                {/* Hair Sheen */}
                <path
                  d="M 155 150 C 180 142, 220 142, 245 150"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}
          </g>
        </svg>
      </div>
      )}

      {/* 3. Floating Hearts on Screen (TikTok Live aesthetic) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {floatingHearts.map((heart) => (
          <div
            key={heart.id}
            className="absolute transition-all duration-1000 ease-out animate-fade-out"
            style={{
              left: `${heart.x}%`,
              bottom: `${100 - heart.y + 10}%`,
              transform: `translateY(-${Math.random() * 80 + 40}px) scale(${0.8 + Math.random() * 0.5})`,
              opacity: 0.9,
            }}
          >
            <Heart size={28} fill={heart.color} stroke={heart.color} className="drop-shadow-lg" />
          </div>
        ))}
      </div>

      {/* 4. TOP HUD: TikTok Live Broadcast Header */}
      <div className="relative z-20 p-3 flex items-start justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent">
        {/* Host Avatar & Details */}
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-lg">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 p-0.5">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center font-bold text-xs text-white uppercase">
                {persona.nameArabic.slice(0, 1)}
              </div>
            </div>
            {isSpeaking && (
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-black"></span>
              </span>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-white font-bold text-xs leading-none">
                {lang === 'ar' ? persona.nameArabic : persona.nameEnglish}
              </span>
              <span className="text-[10px] bg-rose-500/80 text-white px-1.5 py-0.2 rounded font-semibold">
                AI Host
              </span>
            </div>
            <span className="text-amber-300/90 text-[10px] font-mono leading-tight mt-0.5">
              {totalLikes.toLocaleString()} {lang === 'ar' ? 'إعجاب' : 'likes'}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onTapScreen) onTapScreen();
            }}
            className="ml-2 bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full transition-all shadow-md active:scale-95"
          >
            + {lang === 'ar' ? 'متابعة' : 'Follow'}
          </button>
        </div>

        {/* Viewers & Live Indicator */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
            <Eye size={12} className="text-white/80" />
            <span className="text-white font-mono text-xs font-semibold">
              {viewerCount.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-rose-600 px-2 py-1 rounded-full text-white text-[11px] font-bold tracking-wider animate-pulse shadow-lg">
            <Radio size={12} />
            <span>LIVE</span>
          </div>
        </div>
      </div>

      {/* 5. TikTok Mandatory Synthetic Media & AI Host Disclosure Banner */}
      <div className="relative z-10 px-3 py-1 flex items-center justify-between text-[11px]">
        <div className="inline-flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-slate-300">
          <ShieldCheck size={12} className="text-emerald-400" />
          <span className="font-mono text-[10px] tracking-tight">
            #AI #VirtualCreator #بث_مباشر_افتراضي
          </span>
        </div>

        {/* Real-time VU audio meter */}
        <div className="flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-lg border border-white/10">
          <Volume2 size={12} className={isSpeaking ? 'text-emerald-400 animate-pulse' : 'text-slate-400'} />
          <div className="flex items-end gap-0.5 h-3 w-8">
            <div
              className="w-1.5 bg-emerald-400 rounded-xs transition-all duration-75"
              style={{ height: `${Math.max(15, audioLevel * 100)}%` }}
            />
            <div
              className="w-1.5 bg-emerald-400 rounded-xs transition-all duration-75"
              style={{ height: `${Math.max(15, audioLevel * 85)}%` }}
            />
            <div
              className="w-1.5 bg-amber-400 rounded-xs transition-all duration-75"
              style={{ height: `${Math.max(10, audioLevel * 115)}%` }}
            />
            <div
              className="w-1.5 bg-rose-500 rounded-xs transition-all duration-75"
              style={{ height: `${Math.max(5, audioLevel * 130)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 5.1 QUICK ACTIONS FLOATING MENU BUTTON & DRAWER */}
      <div
        className="absolute top-16 right-3 z-30"
        onClick={(e) => e.stopPropagation()}
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        {/* Toggle Floating Button */}
        <button
          type="button"
          onClick={() => setIsQuickActionsOpen(!isQuickActionsOpen)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-xl border backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
            isQuickActionsOpen
              ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-400/50'
              : 'bg-black/65 hover:bg-black/85 text-amber-300 border-amber-400/40 hover:border-amber-400'
          }`}
          title={lang === 'ar' ? 'إجراءات تفاعلية فورية' : 'Quick Actions'}
        >
          <Zap size={13} className={isQuickActionsOpen ? 'text-slate-950' : 'text-amber-400 animate-pulse'} />
          <span className="text-[11px]">{lang === 'ar' ? 'إجراءات سريعة ⚡' : 'Quick Actions ⚡'}</span>
        </button>

        {/* Floating Quick Action Drawer / Popover Menu */}
        {isQuickActionsOpen && (
          <div className="mt-1.5 w-48 bg-slate-950/95 backdrop-blur-xl border border-amber-400/40 rounded-2xl p-2 shadow-2xl flex flex-col gap-1 text-right animate-fade-in ring-1 ring-white/10">
            <div className="px-2 py-1 text-[10px] text-amber-300 font-bold border-b border-white/10 flex items-center justify-between">
              <span>{lang === 'ar' ? 'تفاعل فوري بدون انتظار' : 'Direct Quick Actions'}</span>
              <span className="text-[9px] text-slate-400 font-mono">0s Delay</span>
            </div>

            {/* Action 1: Wave */}
            <button
              type="button"
              onClick={() => handleTriggerAction('wave')}
              className="flex items-center gap-2 p-2 rounded-xl text-xs text-white hover:bg-amber-500/20 hover:text-amber-200 transition-all text-right w-full cursor-pointer"
            >
              <span className="text-base">👋</span>
              <div className="flex flex-col">
                <span className="font-bold leading-tight">{lang === 'ar' ? 'لوّحي باليد (Wave)' : 'Wave Hand'}</span>
                <span className="text-[9px] text-slate-400">{lang === 'ar' ? 'ترحيب مباشر بالجمهور' : 'Instant greeting'}</span>
              </div>
            </button>

            {/* Action 2: Laugh */}
            <button
              type="button"
              onClick={() => handleTriggerAction('laugh')}
              className="flex items-center gap-2 p-2 rounded-xl text-xs text-white hover:bg-amber-500/20 hover:text-amber-200 transition-all text-right w-full cursor-pointer"
            >
              <span className="text-base">😄</span>
              <div className="flex flex-col">
                <span className="font-bold leading-tight">{lang === 'ar' ? 'ضحكة عفوية (Laugh)' : 'Playful Laugh'}</span>
                <span className="text-[9px] text-slate-400">{lang === 'ar' ? 'تفاعل مرح وبشوش' : 'Charming chuckle'}</span>
              </div>
            </button>

            {/* Action 3: Nod */}
            <button
              type="button"
              onClick={() => handleTriggerAction('nod')}
              className="flex items-center gap-2 p-2 rounded-xl text-xs text-white hover:bg-amber-500/20 hover:text-amber-200 transition-all text-right w-full cursor-pointer"
            >
              <span className="text-base">🤝</span>
              <div className="flex flex-col">
                <span className="font-bold leading-tight">{lang === 'ar' ? 'إيماءة موافقة (Nod)' : 'Agreement Nod'}</span>
                <span className="text-[9px] text-slate-400">{lang === 'ar' ? 'تأكيد وإيماءة بالرأس' : 'Affirmative nod'}</span>
              </div>
            </button>

            {/* Action 4: Cheer */}
            <button
              type="button"
              onClick={() => handleTriggerAction('cheer')}
              className="flex items-center gap-2 p-2 rounded-xl text-xs text-white hover:bg-amber-500/20 hover:text-amber-200 transition-all text-right w-full cursor-pointer"
            >
              <span className="text-base">✨</span>
              <div className="flex flex-col">
                <span className="font-bold leading-tight">{lang === 'ar' ? 'تحميس البث (Cheer)' : 'Cheer & Hype'}</span>
                <span className="text-[9px] text-slate-400">{lang === 'ar' ? 'رفع حماس المتابعين' : 'High energy boost'}</span>
              </div>
            </button>

            {/* Action 5: Heart Shower */}
            <button
              type="button"
              onClick={() => handleTriggerAction('heart')}
              className="flex items-center gap-2 p-2 rounded-xl text-xs text-rose-300 hover:bg-rose-500/20 transition-all text-right w-full cursor-pointer"
            >
              <span className="text-base">💖</span>
              <div className="flex flex-col">
                <span className="font-bold leading-tight">{lang === 'ar' ? 'إمطار قلوب (Hearts)' : 'Heart Shower'}</span>
                <span className="text-[9px] text-slate-400">{lang === 'ar' ? 'شكر الداعمين وتكبيس' : 'Grateful celebration'}</span>
              </div>
            </button>
          </div>
        )}

        {/* 5.1.1 Floating Image Replacement Mode Button */}
        {onOpenImageReplacementModal && (
          <button
            type="button"
            onClick={onOpenImageReplacementModal}
            className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-xl border backdrop-blur-md transition-all active:scale-95 cursor-pointer bg-gradient-to-r from-rose-600/95 via-pink-600/95 to-amber-500/90 hover:from-rose-500 hover:to-pink-500 text-white border-rose-300/40 ring-1 ring-white/20 hover:ring-rose-400"
            title={lang === 'ar' ? 'وضع استبدال وتخصيص صورة المضيفة' : 'Image Replacement Mode'}
          >
            <Camera size={13} className="text-white animate-pulse" />
            <span className="text-[11px]">{lang === 'ar' ? 'استبدال الصورة 🖼️' : 'Replace Image 🖼️'}</span>
          </button>
        )}
      </div>

      {/* 5.1.2 PICTURE-IN-PICTURE (PIP) STAGE SLIDE OVERLAY */}
      {pipOverlay && pipOverlay.enabled && pipOverlay.imageUrl && (
        <div
          className={`absolute z-30 transition-all max-w-[170px] sm:max-w-[210px] bg-slate-950/95 backdrop-blur-md rounded-2xl p-2 border border-cyan-400/50 shadow-2xl animate-fade-in ring-1 ring-cyan-500/30 ${
            pipOverlay.position === 'top-left'
              ? 'top-28 left-3'
              : pipOverlay.position === 'top-right'
              ? 'top-32 right-3'
              : pipOverlay.position === 'bottom-left'
              ? 'bottom-28 left-3'
              : 'bottom-28 right-3'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-1.5 text-[9px] text-cyan-300 font-bold px-0.5">
            <span className="flex items-center gap-1 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              <span className="truncate">{pipOverlay.title || (lang === 'ar' ? 'شريحة عرض صيدلانية' : 'Slide Overlay')}</span>
            </span>
            {onClosePipOverlay && (
              <button
                type="button"
                onClick={onClosePipOverlay}
                className="w-4 h-4 rounded-full bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors text-[10px]"
                title={lang === 'ar' ? 'إغلاق الشريحة' : 'Close Slide'}
              >
                ✕
              </button>
            )}
          </div>
          <div className="rounded-xl overflow-hidden bg-black border border-white/10 aspect-video relative group">
            <img
              src={pipOverlay.imageUrl}
              alt={pipOverlay.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
      )}

      {/* 5.2 FLOATING EMOTION HOTKEYS CONTROL PANEL OVERLAY (One-Tap & Keyboard [1-8]) */}
      <div
        className="absolute top-16 left-3 z-30"
        onClick={(e) => e.stopPropagation()}
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        {/* Toggle Floating Button */}
        <button
          type="button"
          onClick={() => setIsEmotionPanelOpen(!isEmotionPanelOpen)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-xl border backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
            isEmotionPanelOpen
              ? 'bg-purple-500 text-white border-purple-300 ring-2 ring-purple-400/50'
              : 'bg-black/65 hover:bg-black/85 text-purple-300 border-purple-400/40 hover:border-purple-400'
          }`}
          title={lang === 'ar' ? 'لوحة المشاعر السريعة [1-8]' : 'Live Emotion Hotkeys [1-8]'}
        >
          <Smile size={13} className={isEmotionPanelOpen ? 'text-white' : 'text-purple-400 animate-pulse'} />
          <span className="text-[11px]">
            {lang === 'ar' ? 'المشاعر السريعة 🎭' : 'Emotions 🎭'}
          </span>
          <span className="px-1 py-0.2 rounded bg-purple-950/80 text-[9px] font-mono font-bold text-purple-200 border border-purple-400/30">
            [1-8]
          </span>
        </button>

        {/* Floating Emotion Hotkeys Overlay Panel */}
        {isEmotionPanelOpen && (
          <div className="mt-1.5 w-60 sm:w-64 bg-slate-950/95 backdrop-blur-xl border border-purple-400/50 rounded-2xl p-2.5 shadow-2xl flex flex-col gap-1.5 text-right animate-fade-in ring-1 ring-white/10 max-h-[460px] overflow-y-auto">
            {/* Panel Header */}
            <div className="px-1 pb-1.5 border-b border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <Keyboard size={13} className="text-purple-400" />
                  <span>{lang === 'ar' ? 'تدخل فوري في المشاعر' : 'Live Emotion Intervention'}</span>
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'ar' ? 'انقر أو اضغط على الأرقام 1-8 من الكيبورد' : 'One-tap or press keys [1-8]'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEmotionPanelOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-all text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Auto Voice Interjection Toggle */}
            <div className="bg-purple-950/40 border border-purple-500/20 rounded-xl p-2 flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-1.5 text-purple-200">
                <Mic size={11} className={autoInterveneVoice ? 'text-emerald-400 animate-pulse' : 'text-slate-400'} />
                <span className="font-semibold">
                  {lang === 'ar' ? 'نطق عبارة تفاعلية فورية عند التبديل' : 'Speak phrase on switch'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoInterveneVoice}
                onChange={(e) => setAutoInterveneVoice(e.target.checked)}
                className="accent-purple-500 cursor-pointer w-3.5 h-3.5"
              />
            </div>

            {/* One-Tap Emotion Hotkey Buttons */}
            <div className="grid grid-cols-1 gap-1">
              {emotionHotkeysList.map((item) => {
                const isSelected = currentEmotion === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      handleSwitchEmotion(
                        item.id,
                        item.labelAr,
                        item.icon,
                        item.keyNumber,
                        item.intervenePhrase
                      )
                    }
                    className={`flex items-center justify-between p-2 rounded-xl text-xs border transition-all text-right w-full cursor-pointer relative ${
                      isSelected
                        ? 'bg-purple-500/30 border-purple-400 text-white shadow-lg ring-1 ring-purple-400/50'
                        : `bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-200 hover:text-white hover:border-slate-700`
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{item.icon}</span>
                      <div className="flex flex-col text-right">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold leading-tight">
                            {lang === 'ar' ? item.labelAr : item.labelEn}
                          </span>
                          {isSelected && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          )}
                        </div>
                        <span className="text-[9px] text-slate-400 leading-none mt-0.5">
                          {item.badge}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isSelected && (
                        <Check size={12} className="text-emerald-400 stroke-[3]" />
                      )}
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-950/80 text-[10px] font-mono font-bold text-cyan-300 border border-white/10 shadow-inner">
                        [{item.keyNumber}]
                      </kbd>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Floating Emotion Switch Feedback Toast */}
      {emotionFeedbackToast && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-bounce">
          <div className="bg-gradient-to-r from-purple-600/95 via-indigo-600/95 to-cyan-600/95 text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-2xl border border-white/40 backdrop-blur-md flex items-center gap-2">
            <span className="text-base">{emotionFeedbackToast.icon}</span>
            <span>{emotionFeedbackToast.text}</span>
            <kbd className="px-1.5 py-0.2 rounded bg-black/40 text-[10px] font-mono font-bold text-cyan-300 border border-white/20">
              [{emotionFeedbackToast.keyNumber}]
            </kbd>
          </div>
        </div>
      )}

      {/* Dynamic Active Gesture Floating Toast Badge */}
      {activeGesture && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 z-30 pointer-events-none animate-bounce">
          <div className="bg-gradient-to-r from-amber-500/95 via-rose-500/95 to-purple-600/95 text-white text-xs font-extrabold px-4 py-2 rounded-full shadow-2xl border border-white/30 backdrop-blur-md flex items-center gap-2">
            <Zap size={14} className="text-yellow-200 animate-spin" />
            <span>{activeGesture}</span>
          </div>
        </div>
      )}

      {/* 6. Mid Overlay: Gifter Celebration Banner (if a gift was sent recently) */}
      {latestGift && (
        <div className="relative z-20 mx-4 my-2 animate-bounce">
          <div className="bg-gradient-to-r from-amber-500/90 via-rose-500/90 to-purple-600/90 backdrop-blur-md p-2.5 rounded-2xl border border-amber-300/40 shadow-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl shadow-inner">
                🎁
              </div>
              <div>
                <div className="text-white text-xs font-bold leading-tight flex items-center gap-1">
                  <span>{latestGift.username}</span>
                  <span className="text-amber-200 text-[10px] font-normal">
                    {lang === 'ar' ? 'أرسل هدية' : 'sent'}
                  </span>
                </div>
                <div className="text-yellow-200 text-xs font-extrabold flex items-center gap-1">
                  <span>{latestGift.giftName}</span>
                  <span className="text-white text-[10px]">x{latestGift.count}</span>
                </div>
              </div>
            </div>
            <Sparkles size={18} className="text-amber-200 animate-spin" />
          </div>
        </div>
      )}

      {/* 7. BOTTOM OVERLAY: Pinned Question / Current Speech / TikTok Chat Stream */}
      <div className="relative z-20 p-3 space-y-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
        {/* Active Spoken Speech Subtitles Bubble (Modern Standard Arabic) */}
        {(currentSpokenText || activeComment?.aiResponseArabic) && (
          <div className="bg-slate-950/90 backdrop-blur-md p-3 rounded-2xl border border-cyan-500/50 shadow-2xl animate-fade-in ring-1 ring-cyan-500/20">
            <div className="flex items-center justify-between mb-1 text-[11px] text-cyan-400 font-bold">
              <span className="flex items-center gap-1.5">
                <Mic size={14} className={isSpeaking ? "text-cyan-400 animate-pulse" : "text-slate-400"} />
                <span>{lang === 'ar' ? 'حديث المضيفة المنطوق' : 'Spoken Voice Broadcast'}</span>
              </span>
              {isSpeaking && (
                <span className="flex items-center gap-1 text-[10px] bg-rose-500/30 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded-full font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
                  {lang === 'ar' ? 'تتحدث الآن' : 'SPEAKING'}
                </span>
              )}
            </div>
            <p className="text-white text-xs sm:text-sm font-semibold leading-relaxed font-sans text-right" dir="rtl">
              {currentSpokenText || activeComment?.aiResponseArabic}
            </p>
          </div>
        )}

        {/* Pinned Audience Comment / Question */}
        {activeComment && (
          <div className="bg-black/60 backdrop-blur-md px-3 py-2 rounded-xl border border-white/15 flex items-start gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] text-white font-bold shrink-0 mt-0.5">
              {activeComment.username.slice(0, 1)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-amber-300 font-bold text-xs truncate">
                  {activeComment.username}
                </span>
                {activeComment.isGifter && (
                  <span className="text-[9px] bg-amber-500/30 text-amber-300 px-1.5 py-0.2 rounded border border-amber-500/30 font-bold">
                    Gifter ⭐
                  </span>
                )}
              </div>
              <p className="text-slate-100 text-xs mt-0.5 line-clamp-2" dir="auto">
                {activeComment.text}
              </p>
            </div>
          </div>
        )}

        {/* TikTok Live Quick Interaction Bar */}
        <div className="flex items-center justify-between pt-1 text-slate-300">
          <div className="flex items-center gap-2">
            <span className="text-[11px] bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full cursor-pointer backdrop-blur-sm border border-white/10">
              {lang === 'ar' ? 'إضافة تعليق...' : 'Add comment...'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onTapScreen) onTapScreen();
              }}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white backdrop-blur-sm transition-transform active:scale-90"
              title={lang === 'ar' ? 'تكبيس وإعجاب' : 'Tap & Like'}
            >
              <Heart size={18} className="text-rose-500 fill-rose-500" />
            </button>
            <div
              className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 backdrop-blur-sm cursor-pointer hover:bg-amber-500/30 transition-transform active:scale-90"
              title="Gift"
            >
              <Gift size={18} />
            </div>
          </div>
        </div>
      </div>

      {/* Paused / Break Screen Overlay */}
      {isPaused && (
        <div className="absolute inset-0 bg-black/75 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-center p-6 space-y-3">
          <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
            <Radio size={32} />
          </div>
          <h3 className="text-white text-lg font-bold">
            {lang === 'ar' ? 'البث في استراحة مؤقتة' : 'Stream on Intermission'}
          </h3>
          <p className="text-slate-300 text-xs max-w-xs">
            {lang === 'ar'
              ? 'المضيفة في استراحة مجدولة وفقاً لإرشادات منصة تيك توك ضد إرهاق البث المستمر.'
              : 'Host is on a scheduled anti-fatigue break compliant with TikTok continuous streaming policy.'}
          </p>
        </div>
      )}
    </div>
  );
};
