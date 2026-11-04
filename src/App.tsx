import React, { useState, useEffect, useRef } from 'react';
import {
  Persona,
  VisemeType,
  EmotionType,
  CommentItem,
  StreamSessionState,
  ServerHealth,
  TikTokComplianceData,
  ProsodySettings,
} from './types';
import { PERSONAS, PRESET_TOPICS } from './data/personas';
import { audioLipSyncEngine } from './utils/audioLipSync';
import { AvatarCanvas } from './components/AvatarCanvas';
import { BroadcastControls } from './components/BroadcastControls';
import { CommentModerationDesk } from './components/CommentModerationDesk';
import { AvatarVoiceStudio } from './components/AvatarVoiceStudio';
import { AutonomousWatchdogPanel } from './components/AutonomousWatchdogPanel';
import { TikTokCompliancePanel } from './components/TikTokCompliancePanel';
import { TikTokLiveConnectorBar } from './components/TikTokLiveConnectorBar';
import { LipSyncCalibrationPanel } from './components/LipSyncCalibrationPanel';
import { DEFAULT_LIP_CALIBRATION, LipSyncCalibration } from './components/LipSyncCanvas';
import { CinematicHighlightsModal } from './components/CinematicHighlightsModal';
import { PerformanceAnalyticsDashboard } from './components/PerformanceAnalyticsDashboard';
import { ImageReplacementModal, PipOverlayConfig } from './components/ImageReplacementModal';
import confetti from 'canvas-confetti';
import {
  Radio,
  Bot,
  Activity,
  Layers,
  Sparkles,
  Film,
  ShieldCheck,
  MessageSquare,
  Sliders,
  Settings,
  Languages,
  CheckCircle,
  Eye,
  Heart,
  HelpCircle,
  Play,
  Clock,
  Square,
  Volume2,
  BarChart3,
  Camera,
  Image as ImageIcon,
} from 'lucide-react';

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: 'c1',
    username: 'فيصل_الشمري',
    userAvatar: '',
    text: 'ما شاء الله، النطق العربي فصيح جداً وطبيعي! هل المضيفة ذكاء اصطناعي بالكامل؟',
    timestamp: 'منذ دقيقة',
    isGifter: false,
    sentiment: 'question',
    emotion: 'friendly',
    status: 'answered',
    aiResponseArabic: 'أهلاً بك يا فيصل! نعم، أنا مضيفة افتراضية مدعومة بأحدث نماذج الذكاء الاصطناعي، وسعيدة جداً بوجودك معنا في البث!',
    priorityScore: 80,
  },
  {
    id: 'c2',
    username: 'سارة_لايف',
    userAvatar: '',
    text: 'أرسلت هدية مجرة تيك توك 🌌!',
    timestamp: 'منذ لحظات',
    isGifter: true,
    giftName: 'مجرة تيك توك 🌌',
    giftValue: 1000,
    sentiment: 'very_positive',
    emotion: 'grateful',
    status: 'queued',
    aiResponseArabic: 'شكراً جزيلاً يا سارة على هدية المجرة الرائعة! نورتِ البث بوجودك ودعمك المتميز!',
    priorityScore: 100,
  },
  {
    id: 'c3',
    username: 'خالد_تك',
    userAvatar: '',
    text: 'ما هي أهم التطبيقات العملية للذكاء الاصطناعي في 2026 برأيك يا نور؟',
    timestamp: 'الآن',
    isGifter: false,
    sentiment: 'question',
    emotion: 'thinking',
    status: 'queued',
    aiResponseArabic: 'سؤال ممتاز يا خالد! في عام 2026، نشهد ثورة في الرعاية الصحية الشخصية، والمدن الذكية، ومساعدي العمل التوليديين الفائقين.',
    priorityScore: 85,
  },
];

export default function App() {
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [currentPersona, setCurrentPersona] = useState<Persona>(PERSONAS[0]);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionType>('friendly');
  const [activeTopic, setActiveTopic] = useState(PRESET_TOPICS[0].titleArabic);

  // Audio & Visemes
  const [viseme, setViseme] = useState<VisemeType>('REST');
  const [mouthOpenRatio, setMouthOpenRatio] = useState<number>(0);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Session & Comments
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [activeComment, setActiveComment] = useState<CommentItem | null>(null);
  const [latestGift, setLatestGift] = useState<{ username: string; giftName: string; count: number } | null>(null);

  const [session, setSession] = useState<StreamSessionState>({
    isLive: true,
    isPaused: false,
    isAutonomous: true,
    isRecovering: false,
    startedAt: Date.now() - 14 * 60 * 1000,
    viewerCount: 2480,
    totalLikes: 14850,
    totalGiftsValue: 620,
    bitrateKbps: 4500,
    fps: 60,
    droppedFrames: 0,
    audioLagMs: 14,
    lastHeartbeat: Date.now(),
    activePersonaId: PERSONAS[0].id,
    currentTopic: PRESET_TOPICS[0].titleArabic,
    rtmpConnected: true,
    reconnectAttempts: 0,
    complianceLabelsVerified: true,
    breakTimerActive: false,
    tiktokUsername: 'Pharmacist.ss',
    tiktokConnected: false,
    tiktokRoomId: null,
    tiktokStatusMessage: 'الحساب @Pharmacist.ss مرتبط بنجاح (وضع الاستعداد التفاعلي نشط - جاهز للربط عند بدء البث المباشر)',
  });

  const [health, setHealth] = useState<ServerHealth | null>(null);
  const [compliance, setCompliance] = useState<TikTokComplianceData | null>(null);
  const [activeTab, setActiveTab] = useState<'comments' | 'lipsync' | 'avatar' | 'watchdog' | 'compliance' | 'analytics'>('lipsync');
  const [isConnectingTikTok, setIsConnectingTikTok] = useState<boolean>(false);
  const [lipCalibration, setLipCalibration] = useState<LipSyncCalibration>(DEFAULT_LIP_CALIBRATION);
  const [showLipGuides, setShowLipGuides] = useState<boolean>(false);
  const [elevenLabsKey, setElevenLabsKey] = useState<string>('');
  const [elevenLabsVoiceId, setElevenLabsVoiceId] = useState<string>('21m00Tcm4TlvDq8ikWAM');
  const [isHighlightModalOpen, setIsHighlightModalOpen] = useState<boolean>(false);
  const [isImageReplacementModalOpen, setIsImageReplacementModalOpen] = useState<boolean>(false);
  const [pipOverlay, setPipOverlay] = useState<PipOverlayConfig>({
    enabled: false,
    imageUrl: '',
    title: '',
    position: 'top-left',
    opacity: 0.95,
  });
  const [prosodySettings, setProsodySettings] = useState<ProsodySettings>(
    audioLipSyncEngine.getProsodySettings()
  );
  const [currentSpokenText, setCurrentSpokenText] = useState<string>(
    'يا هلا والله وغلا بأحلى متابعين في الدنيا! نورتوا البث يا أطيب ناس، أنا أحلام معكم لايف ومبسوطة جداً بوجودكم اليوم. شاركوني أسئلتكم بالتكبيس، ومجهّزة لكم نصائح ومعلومات صيدلانية وتجميلية رهيبة!'
  );
  const [spokenRepliesCount, setSpokenRepliesCount] = useState<number>(5);
  const [sessionSeconds, setSessionSeconds] = useState<number>(70);

  const idleTimerRef = useRef<number>(Date.now());

  // Real-time session elapsed timer
  useEffect(() => {
    if (!session.isLive || session.isPaused) return;
    const timer = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [session.isLive, session.isPaused]);

  const formatSessionTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}د ${s}ث`;
  };

  // 1. Initialize Audio Lip Sync Engine callbacks
  useEffect(() => {
    audioLipSyncEngine.registerCallbacks({
      onVisemeChange: (newViseme, mouthRatio) => {
        setViseme(newViseme);
        setMouthOpenRatio(mouthRatio);
      },
      onAudioLevelChange: (level) => {
        setAudioLevel(level);
      },
      onStartSpeaking: () => {
        setIsSpeaking(true);
      },
      onEndSpeaking: () => {
        setIsSpeaking(false);
        setViseme('REST');
        setMouthOpenRatio(0);
        setAudioLevel(0);
      },
    });

    return () => {
      audioLipSyncEngine.stopSpeaking();
    };
  }, []);

  // 2. Real-Time TikTok Live Events via SSE Stream
  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/tiktok/stream');

      eventSource.addEventListener('status', (e: any) => {
        try {
          const data = JSON.parse(e.data);
          setSession((prev) => ({
            ...prev,
            tiktokConnected: data.connected ?? prev.tiktokConnected,
            tiktokUsername: data.username ?? prev.tiktokUsername,
            tiktokRoomId: data.roomId ?? prev.tiktokRoomId,
            tiktokStatusMessage: data.message ?? prev.tiktokStatusMessage,
          }));
        } catch {}
      });

      eventSource.addEventListener('tiktokConnected', (e: any) => {
        setIsConnectingTikTok(false);
        try {
          const data = JSON.parse(e.data);
          setSession((prev) => ({
            ...prev,
            tiktokConnected: true,
            tiktokUsername: data.username,
            tiktokRoomId: data.roomId,
            tiktokStatusMessage: `متصل بالبث المباشر لـ @${data.username}`,
          }));
        } catch {}
      });

      eventSource.addEventListener('tiktokDisconnected', (e: any) => {
        setIsConnectingTikTok(false);
        try {
          const data = JSON.parse(e.data);
          setSession((prev) => ({
            ...prev,
            tiktokConnected: false,
            tiktokStatusMessage: data.reason || data.error || 'انقطع الاتصال',
          }));
        } catch {}
      });

      eventSource.addEventListener('chat', (e: any) => {
        try {
          const data = JSON.parse(e.data);
          injectNewComment(data.username, data.text, false);
        } catch {}
      });

      eventSource.addEventListener('gift', (e: any) => {
        try {
          const data = JSON.parse(e.data);
          injectNewComment(
            data.username,
            `أرسل هدية ${data.giftName} (x${data.repeatCount || 1})!`,
            true,
            data.giftName
          );
        } catch {}
      });

      eventSource.addEventListener('like', (e: any) => {
        try {
          const data = JSON.parse(e.data);
          if (data.totalLikes) {
            setSession((prev) => ({ ...prev, totalLikes: data.totalLikes }));
          }
        } catch {}
      });

      eventSource.addEventListener('roomUser', (e: any) => {
        try {
          const data = JSON.parse(e.data);
          if (typeof data.viewerCount === 'number') {
            setSession((prev) => ({ ...prev, viewerCount: data.viewerCount }));
          }
        } catch {}
      });
    } catch (err) {
      console.warn('SSE connection error:', err);
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  // 3. Fetch server health & compliance
  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const [hRes, cRes] = await Promise.all([
          fetch('/api/health'),
          fetch('/api/compliance/status'),
        ]);
        if (hRes.ok) {
          const data = await hRes.json();
          setHealth(data);
          if (data.session) {
            setSession((prev) => ({
              ...prev,
              bitrateKbps: data.session.bitrateKbps || prev.bitrateKbps,
              fps: data.session.fps || prev.fps,
              droppedFrames: data.session.droppedFrames || prev.droppedFrames,
              audioLagMs: data.session.audioLagMs || prev.audioLagMs,
              tiktokConnected: data.session.tiktokConnected ?? prev.tiktokConnected,
              tiktokUsername: data.session.tiktokUsername ?? prev.tiktokUsername,
              tiktokRoomId: data.session.tiktokRoomId ?? prev.tiktokRoomId,
              tiktokStatusMessage: data.session.tiktokStatusMessage ?? prev.tiktokStatusMessage,
            }));
          }
        }
        if (cRes.ok) {
          const compData = await cRes.json();
          setCompliance(compData);
        }
      } catch (err) {
        console.warn('Health fetch error:', err);
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 4000);
    return () => clearInterval(interval);
  }, []);

  // 3. Autonomous Loop: Process comments & trigger fillers
  useEffect(() => {
    if (!session.isLive || session.isPaused || !session.isAutonomous) return;

    const autonomousWorker = setInterval(async () => {
      if (isSpeaking) {
        idleTimerRef.current = Date.now();
        return;
      }

      // Check for queued comments, prioritized by Gifter > Question > Oldest
      const queuedList = comments.filter((c) => c.status === 'queued');
      if (queuedList.length > 0) {
        const sorted = [...queuedList].sort((a, b) => b.priorityScore - a.priorityScore);
        const topItem = sorted[0];

        // Process this comment
        handleApproveAndSpeak(topItem);
        idleTimerRef.current = Date.now();
        return;
      }

      // If idle for more than 16 seconds, generate a filler monologue
      const idleDuration = Date.now() - idleTimerRef.current;
      if (idleDuration > 16000) {
        idleTimerRef.current = Date.now();
        triggerAutonomousFiller();
      }
    }, 3500);

    return () => clearInterval(autonomousWorker);
  }, [session.isLive, session.isPaused, session.isAutonomous, isSpeaking, comments]);

  // 4. Simulated TikTok Live comment ingestion stream
  useEffect(() => {
    if (!session.isLive || session.isPaused) return;

    const simStream = setInterval(() => {
      // 30% chance of new comment every 9 seconds
      if (Math.random() < 0.35) {
        const sampleUsers = ['أحمد_دبي', 'ريم_الرياض', 'فهد_الكويت', 'مروة_القاهرة', 'عمر_عمان', 'دانة_قطر'];
        const sampleQuestions = [
          'بث رائع جداً، استمري يا مبدعة!',
          'ما رأيك في مستقبل الروبوتات في منازلنا؟',
          'تحية لكِ من الرياض! البث منوّر اليوم.',
          'هل تنصحين بدراسة علوم الحاسب والذكاء الاصطناعي الآن؟',
          'أجمل بث مباشر على تيك توك، التكبيس شغال!',
        ];

        const randomUser = sampleUsers[Math.floor(Math.random() * sampleUsers.length)];
        const randomText = sampleQuestions[Math.floor(Math.random() * sampleQuestions.length)];

        injectNewComment(randomUser, randomText, false);
      }
    }, 8500);

    return () => clearInterval(simStream);
  }, [session.isLive, session.isPaused, activeTopic]);

  // Speech helper: Call server TTS or browser synthesis
  const speakArabicPhrase = async (phrase: string, emotion: EmotionType = 'friendly') => {
    setCurrentEmotion(emotion);
    setCurrentSpokenText(phrase);
    setSpokenRepliesCount((prev) => prev + 1);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: phrase,
          voiceName: currentPersona.voiceName,
          emotion,
          elevenLabsKey: elevenLabsKey.trim() || undefined,
          elevenLabsVoiceId: elevenLabsVoiceId.trim() || undefined,
          prosody: prosodySettings,
        }),
      });

      const data = await res.json();
      await audioLipSyncEngine.speakText(phrase, {
        base64Audio: data.available ? data.audioData : undefined,
        speed: currentPersona.voiceSpeed,
        pitch: currentPersona.voicePitch,
        voiceName: currentPersona.voiceName,
        prosody: prosodySettings,
      });
    } catch {
      // Direct Web Speech fallback with Human-Like Prosody
      await audioLipSyncEngine.speakText(phrase, {
        speed: currentPersona.voiceSpeed,
        pitch: currentPersona.voicePitch,
        prosody: prosodySettings,
      });
    }
  };

  // Speak approved comment
  const handleApproveAndSpeak = async (comment: CommentItem) => {
    let replyText = comment.aiResponseArabic;

    // If no AI reply formulated yet, generate via Gemini API
    if (!replyText) {
      try {
        const res = await fetch('/api/generate-reply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            comment: comment.text,
            username: comment.username,
            isGifter: comment.isGifter,
            giftName: comment.giftName,
            currentTopic: activeTopic,
            personaName: currentPersona.nameArabic,
            personaTone: currentPersona.defaultTone,
          }),
        });
        const data = await res.json();
        replyText = data.replyArabic;
        comment.emotion = data.emotion || 'friendly';
      } catch (err) {
        replyText = `يا هلا وغلا يا ${comment.username}! نورت البث والله وأسعدتني طلتك ومشاركتك الجميلة معنا اليوم!`;
      }
    }

    // Update status to speaking
    setComments((prev) =>
      prev.map((c) =>
        c.id === comment.id
          ? { ...c, status: 'speaking', aiResponseArabic: replyText }
          : c
      )
    );

    setActiveComment({ ...comment, aiResponseArabic: replyText });

    // Speak aloud in Arabic with synchronized lip movements
    await speakArabicPhrase(replyText || '', comment.emotion);

    // After finish, mark as answered
    setComments((prev) =>
      prev.map((c) => (c.id === comment.id ? { ...c, status: 'answered' } : c))
    );
  };

  // Trigger filler monologue
  const triggerAutonomousFiller = async () => {
    try {
      const res = await fetch('/api/generate-filler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentTopic: activeTopic,
          personaName: currentPersona.nameArabic,
          personaTone: currentPersona.defaultTone,
        }),
      });

      const data = await res.json();
      const monologue = data.monologueArabic;

      setActiveComment({
        id: `filler-${Date.now()}`,
        username: currentPersona.nameArabic,
        userAvatar: '',
        text: `فقرة حوارية: ${activeTopic}`,
        timestamp: 'الآن',
        isGifter: false,
        sentiment: 'positive',
        emotion: data.emotion || 'enthusiastic',
        status: 'speaking',
        aiResponseArabic: monologue,
        priorityScore: 50,
      });

      await speakArabicPhrase(monologue, data.emotion || 'enthusiastic');
    } catch (err) {
      console.warn('Filler generation failed:', err);
    }
  };

  // Instant Quick Action Trigger (Wave, Laugh, Nod, Cheer, Heart) without queue delay
  const handleAvatarQuickAction = (actionId: 'wave' | 'laugh' | 'nod' | 'cheer' | 'heart') => {
    switch (actionId) {
      case 'wave':
        speakArabicPhrase('أهلاً وسهلاً بكم جميعاً في البث المباشر! منورين الشاشة وسعيدة جداً بوجودكم معنا اليوم!', 'enthusiastic');
        break;
      case 'laugh':
        speakArabicPhrase('ههههه رائع جداً ولطيف! أسعدتموني بهذا الموقف الجميل والتفاعل العفوي!', 'witty');
        break;
      case 'nod':
        speakArabicPhrase('نعم تماماً، متفقة معكم 100%! كلام سليم وفكرة ذكية ورائعة جداً.', 'friendly');
        break;
      case 'cheer':
        speakArabicPhrase('يا هلا والله بالداعمين والمتابعين! شدوا الهمة والتكبيس يا أبطال، البث بكم أجمل!', 'enthusiastic');
        break;
      case 'heart':
        speakArabicPhrase('شكراً جزيلاً من كل قلبي على هذا الدعم والمحبة الكبيرة، أنتم الأفضل دائماً!', 'grateful');
        confetti({
          particleCount: 50,
          spread: 80,
          origin: { y: 0.65 },
        });
        break;
    }
  };

  // Inject a new comment
  const injectNewComment = async (
    username: string,
    text: string,
    isGifter: boolean,
    giftName?: string
  ) => {
    // 1. Check moderation filter
    const modRes = await fetch('/api/moderation/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, username }),
    });
    const modData = await modRes.json();

    if (!modData.allowed) {
      const flaggedItem: CommentItem = {
        id: `c-${Date.now()}`,
        username,
        userAvatar: '',
        text,
        timestamp: 'الآن',
        isGifter,
        sentiment: 'neutral',
        emotion: 'calm',
        status: 'flagged',
        flaggedReason: modData.reason || 'مخالفة معايير المجتمع',
        priorityScore: 0,
      };
      setComments((prev) => [flaggedItem, ...prev]);
      return;
    }

    // 2. Draft AI response via server
    let aiResponseArabic = '';
    let emotion: EmotionType = isGifter ? 'grateful' : 'friendly';

    try {
      const replyRes = await fetch('/api/generate-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          comment: text,
          username,
          isGifter,
          giftName,
          currentTopic: activeTopic,
          personaName: currentPersona.nameArabic,
          personaTone: currentPersona.defaultTone,
        }),
      });
      const replyData = await replyRes.json();
      aiResponseArabic = replyData.replyArabic;
      if (replyData.emotion) emotion = replyData.emotion;
    } catch {
      aiResponseArabic = isGifter
        ? `شكراً جزيلاً يا ${username} على ${giftName || 'الهدية'} الرائعة!`
        : `أهلاً بك يا ${username}! يسعدنا تواجدك معنا في البث!`;
    }

    const newItem: CommentItem = {
      id: `c-${Date.now()}`,
      username,
      userAvatar: '',
      text: isGifter ? `أرسل هدية ${giftName || 'هدية تيك توك'}!` : text,
      timestamp: 'الآن',
      isGifter,
      giftName,
      giftValue: isGifter ? 500 : undefined,
      sentiment: isGifter ? 'very_positive' : 'positive',
      emotion,
      status: 'queued',
      aiResponseArabic,
      priorityScore: isGifter ? 100 : 70,
    };

    setComments((prev) => [newItem, ...prev]);

    if (isGifter) {
      setLatestGift({ username, giftName: giftName || 'Gift', count: 1 });
      setSession((prev) => ({ ...prev, totalGiftsValue: prev.totalGiftsValue + 100 }));
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#FF2D55', '#F59E0B', '#10B981'],
      });
      setTimeout(() => setLatestGift(null), 5000);
    }
  };

  // Stream controls
  const handleControlAction = async (action: 'start' | 'pause' | 'stop' | 'reconnect') => {
    try {
      const res = await fetch('/api/stream/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, personaId: currentPersona.id, currentTopic: activeTopic }),
      });
      const data = await res.json();
      if (data.session) {
        setSession((prev) => ({
          ...prev,
          ...data.session,
        }));
      }
    } catch {
      // Local state update
      if (action === 'start') {
        setSession((prev) => ({ ...prev, isLive: true, isPaused: false, startedAt: Date.now() }));
      } else if (action === 'pause') {
        setSession((prev) => ({ ...prev, isPaused: !prev.isPaused }));
      } else if (action === 'stop') {
        setSession((prev) => ({ ...prev, isLive: false, isPaused: false }));
        audioLipSyncEngine.stopSpeaking();
      } else if (action === 'reconnect') {
        setSession((prev) => ({ ...prev, isRecovering: true }));
        setTimeout(() => setSession((prev) => ({ ...prev, isRecovering: false })), 1800);
      }
    }
  };

  // TikTok Live Connection Handlers
  const handleConnectTikTok = async (username: string, sessionId?: string) => {
    setIsConnectingTikTok(true);
    setSession((prev) => ({
      ...prev,
      tiktokUsername: username,
      tiktokStatusMessage: `جاري محاولة الاتصال بغرفة البث @${username}...`,
    }));

    try {
      const res = await fetch('/api/tiktok/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, sessionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIsConnectingTikTok(false);
        setSession((prev) => ({
          ...prev,
          tiktokConnected: false,
          tiktokStatusMessage: data.error || 'فشل الاتصال',
        }));
      }
    } catch (err: any) {
      setIsConnectingTikTok(false);
      setSession((prev) => ({
        ...prev,
        tiktokConnected: false,
        tiktokStatusMessage: err?.message || 'خطأ في الاتصال بالشبكة',
      }));
    }
  };

  const handleDisconnectTikTok = async () => {
    try {
      await fetch('/api/tiktok/disconnect', { method: 'POST' });
    } catch {}
    setSession((prev) => ({
      ...prev,
      tiktokConnected: false,
      tiktokUsername: null,
      tiktokRoomId: null,
      tiktokStatusMessage: 'تم قطع الاتصال بالبث المباشر',
    }));
  };

  // Live Viseme and Lip-Sync Tester
  const handleTestViseme = (v: VisemeType) => {
    setViseme(v);
    setIsSpeaking(true);
    setAudioLevel(0.85);
    setTimeout(() => {
      setIsSpeaking(false);
      setAudioLevel(0);
      setViseme('REST');
    }, 1800);
  };

  // Tap screen handler (increments likes)
  const handleScreenTap = () => {
    setSession((prev) => ({ ...prev, totalLikes: prev.totalLikes + 1 }));
  };

  return (
    <div
      className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white ${
        lang === 'ar' ? 'font-cairo' : 'font-sans'
      }`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* 1. TOP BROADCAST STUDIO NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand & Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 via-pink-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-rose-900/30">
              <Sparkles size={22} className="animate-spin-slow" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-white font-extrabold text-base tracking-tight">
                  {lang === 'ar' ? 'استوديو أحـلام' : 'Ahlam Live Studio'}
                </h1>
                <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold px-2 py-0.5 rounded-full font-mono uppercase">
                  Official AI Host
                </span>
              </div>
              <p className="text-slate-400 text-xs">
                {lang === 'ar'
                  ? 'المضيفة الافتراضية الذكية المعتمدة باللغة العربية الفصحى لتيك توك'
                  : 'Official Adopted Arabic Female AI Livestream Host for TikTok'}
              </p>
            </div>
          </div>

          {/* Active Live Status & Indicators */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Live Indicator Badge */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                session.isLive && !session.isPaused
                  ? 'bg-rose-950/70 border-rose-600/60 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.25)]'
                  : session.isPaused
                  ? 'bg-amber-950/70 border-amber-500/60 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Radio
                size={14}
                className={session.isLive && !session.isPaused ? 'animate-pulse text-rose-500' : ''}
              />
              <span>
                {session.isLive
                  ? session.isPaused
                    ? lang === 'ar'
                      ? 'استراحة مؤقتة'
                      : 'PAUSED'
                    : 'LIVE ON TIKTOK'
                  : lang === 'ar'
                  ? 'البث متوقف'
                  : 'OFFLINE'}
              </span>
            </div>

            {/* Current Topic Dropdown */}
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1 rounded-xl text-xs">
              <span className="text-slate-400 text-[11px] font-medium">
                {lang === 'ar' ? 'الموضوع:' : 'Topic:'}
              </span>
              <select
                value={activeTopic}
                onChange={(e) => {
                  setActiveTopic(e.target.value);
                  setSession((prev) => ({ ...prev, currentTopic: e.target.value }));
                }}
                className="bg-transparent text-cyan-300 font-semibold focus:outline-none cursor-pointer max-w-[180px] truncate"
              >
                {PRESET_TOPICS.map((t) => (
                  <option key={t.id} value={t.titleArabic} className="bg-slate-900 text-white">
                    {lang === 'ar' ? t.titleArabic : t.titleEnglish}
                  </option>
                ))}
              </select>
            </div>

            {/* Cinematic Highlights Button */}
            <button
              onClick={() => setIsHighlightModalOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/20 to-rose-500/20 hover:from-amber-500/30 hover:to-rose-500/30 text-amber-300 text-xs px-3 py-1.5 rounded-xl border border-amber-500/40 transition-all font-semibold shadow-sm"
              title={lang === 'ar' ? 'توليد وتصدير مقاطع هايلايتس سينمائية' : 'Generate & Export Cinematic Highlights'}
            >
              <Film size={14} className="text-amber-400" />
              <span>{lang === 'ar' ? 'مقاطع الهايلايتس 🎬' : 'Highlights 🎬'}</span>
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded-xl border border-slate-800 transition-all font-semibold"
            >
              <Languages size={14} />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN PRODUCTION WORKSPACE (SPLIT SCREEN) */}
      <main className="max-w-7xl mx-auto w-full p-4 md:p-6 flex-1 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: TIKTOK LIVE 9:16 VERTICAL AVATAR CANVAS & STREAM DECK */}
          <div className="lg:col-span-5 flex flex-col items-center w-full">
            <div className="w-full max-w-[400px] bg-slate-900/90 rounded-3xl p-3 shadow-2xl border border-slate-800 ring-1 ring-white/10 flex flex-col gap-2">
              {/* Stream Deck Header (as shown in operator design) */}
              <div className="flex items-center justify-between px-2 py-1 bg-slate-950/70 rounded-2xl border border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="text-white font-bold text-xs">
                    {lang === 'ar' ? 'منصة البث' : 'Live Platform'}
                  </span>
                  <span className="flex items-center gap-1 bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded-full font-bold border border-rose-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                    {lang === 'ar' ? 'مباشر' : 'LIVE'}
                  </span>
                  <span className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full">
                    {lang === 'ar'
                      ? session.tiktokConnected ? 'وضع: تيك توك حقيقي' : 'وضع: محاكاة كاملة'
                      : session.tiktokConnected ? 'Mode: Real TikTok' : 'Mode: Full Sim'}
                  </span>
                </div>

                {/* Quick End / Start Session Button */}
                {session.isLive ? (
                  <button
                    onClick={() => handleControlAction('stop')}
                    className="flex items-center gap-1 bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-xl transition-all shadow-md active:scale-95"
                  >
                    <Square size={12} fill="white" />
                    <span>{lang === 'ar' ? 'إنهاء الجلسة' : 'End Session'}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleControlAction('start')}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-xl transition-all shadow-md active:scale-95"
                  >
                    <Play size={12} fill="white" />
                    <span>{lang === 'ar' ? 'بدء البث' : 'Go Live'}</span>
                  </button>
                )}
              </div>

              {/* The Live Avatar Screen */}
              <div className="w-full rounded-2xl overflow-hidden shadow-inner border border-white/5 bg-slate-950">
                <AvatarCanvas
                  persona={currentPersona}
                  currentEmotion={currentEmotion}
                  isSpeaking={isSpeaking}
                  audioLevel={audioLevel}
                  viseme={viseme}
                  mouthOpenRatio={mouthOpenRatio}
                  viewerCount={session.viewerCount}
                  totalLikes={session.totalLikes}
                  activeComment={activeComment}
                  latestGift={latestGift}
                  isLive={session.isLive}
                  isPaused={session.isPaused}
                  isAutonomous={session.isAutonomous}
                  onTapScreen={handleScreenTap}
                  lang={lang}
                  lipCalibration={lipCalibration}
                  showLipGuides={showLipGuides}
                  currentSpokenText={currentSpokenText}
                  onTriggerQuickAction={handleAvatarQuickAction}
                  onChangeEmotion={(em) => setCurrentEmotion(em)}
                  onInterveneSpeech={(phrase, em) => speakArabicPhrase(phrase, em)}
                  onOpenImageReplacementModal={() => setIsImageReplacementModalOpen(true)}
                  pipOverlay={pipOverlay}
                  onClosePipOverlay={() => setPipOverlay((prev) => ({ ...prev, enabled: false }))}
                />
              </div>

              {/* Session Duration & Maximum Time Bar */}
              <div className="px-2 py-1.5 bg-slate-950/70 rounded-2xl border border-slate-800/80 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-300 font-mono">
                  <span className="flex items-center gap-1 text-cyan-300">
                    <Clock size={12} />
                    <span>
                      {lang === 'ar' ? 'مدة الجلسة:' : 'Duration:'} {formatSessionTime(sessionSeconds)}
                    </span>
                  </span>
                  <span className="text-slate-400 text-[10px]">
                    {lang === 'ar' ? 'الحد الأقصى: 60 دقيقة' : 'Limit: 60 mins'}
                  </span>
                </div>
                {/* Visual Progress Bar */}
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                    style={{ width: `${Math.min(100, Math.round((sessionSeconds / 3600) * 100))}%` }}
                  />
                </div>
              </div>

              {/* Quick Bottom Stats Counters Grid (as shown in operator view) */}
              <div className="grid grid-cols-2 gap-2 mt-0.5">
                <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-1 text-cyan-400 text-xs font-semibold mb-0.5">
                    <Volume2 size={14} />
                    <span>{lang === 'ar' ? 'الردود المنطوقة' : 'Spoken Replies'}</span>
                  </div>
                  <span className="text-xl font-extrabold text-white font-mono">
                    {spokenRepliesCount}
                  </span>
                </div>

                <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-1 text-rose-400 text-xs font-semibold mb-0.5">
                    <MessageSquare size={14} />
                    <span>{lang === 'ar' ? 'التعليقات' : 'Comments'}</span>
                  </div>
                  <span className="text-xl font-extrabold text-white font-mono">
                    {comments.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: OPERATOR STUDIO CONTROL DASHBOARD */}
          <div className="lg:col-span-7 flex flex-col gap-4 w-full max-w-full">
            {/* Real-time TikTok Live Stream Connector Bar (from TikTok-Chat-Reader) */}
            <TikTokLiveConnectorBar
              session={session}
              onConnectTikTok={handleConnectTikTok}
              onDisconnectTikTok={handleDisconnectTikTok}
              isConnecting={isConnectingTikTok}
              lang={lang}
            />

            {/* Master Broadcast Control Bar */}
            <BroadcastControls
              session={session}
              persona={currentPersona}
              isSpeaking={isSpeaking}
              onControlAction={handleControlAction}
              onToggleAutonomous={(auto) => {
                setSession((prev) => ({ ...prev, isAutonomous: auto }));
              }}
              onSpeakCustomText={(txt) => speakArabicPhrase(txt, 'friendly')}
              onTriggerFiller={triggerAutonomousFiller}
              lang={lang}
            />

            {/* Operator Navigation Tabs */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-1.5 flex items-center gap-1.5 shadow-md overflow-x-auto scrollbar-none max-w-full">
              <button
                onClick={() => setIsImageReplacementModalOpen(true)}
                className="shrink-0 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 hover:from-rose-500 hover:to-pink-500 text-white shadow-md active:scale-95 cursor-pointer ring-1 ring-white/20"
                title={lang === 'ar' ? 'وضع استبدال وتخصيص صورة المضيفة' : 'Image Replacement Mode'}
              >
                <Camera size={14} className="animate-pulse" />
                <span>{lang === 'ar' ? 'وضع استبدال الصورة 🖼️' : 'Image Replacement 🖼️'}</span>
              </button>

              <button
                onClick={() => setActiveTab('lipsync')}
                className={`shrink-0 flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'lipsync'
                    ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sliders size={14} />
                <span>{lang === 'ar' ? 'مطابقة الشفاه 👄' : 'Lip-Sync 👄'}</span>
              </button>

              <button
                onClick={() => setActiveTab('comments')}
                className={`shrink-0 flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'comments'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquare size={14} />
                <span>{lang === 'ar' ? 'التعليقات والردود' : 'Live Comments'}</span>
              </button>

              <button
                onClick={() => setActiveTab('avatar')}
                className={`shrink-0 flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'avatar'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles size={14} />
                <span>{lang === 'ar' ? 'تخصيص المظهر والصوت' : 'Avatar & Voice'}</span>
              </button>

              <button
                onClick={() => setActiveTab('watchdog')}
                className={`shrink-0 flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'watchdog'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Activity size={14} />
                <span>{lang === 'ar' ? 'الحراسة 24/7' : '24/7 Watchdog'}</span>
              </button>

              <button
                onClick={() => setActiveTab('compliance')}
                className={`shrink-0 flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'compliance'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldCheck size={14} />
                <span>{lang === 'ar' ? 'شروط تيك توك وRTMP' : 'TikTok & RTMP'}</span>
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`shrink-0 flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'analytics'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 size={14} />
                <span>{lang === 'ar' ? 'تحليلات الأداء' : 'Analytics'}</span>
              </button>
            </div>

            {/* TAB CONTENTS */}
            {activeTab === 'lipsync' && (
              <LipSyncCalibrationPanel
                calibration={lipCalibration}
                onChangeCalibration={(updates) => {
                  setLipCalibration((prev) => ({ ...prev, ...updates }));
                }}
                onResetCalibration={() => setLipCalibration(DEFAULT_LIP_CALIBRATION)}
                onTestViseme={handleTestViseme}
                onTestSpokenPhrase={(txt) => speakArabicPhrase(txt, 'friendly')}
                showGuides={showLipGuides}
                onToggleGuides={setShowLipGuides}
                currentViseme={viseme}
                audioLevel={audioLevel}
                lang={lang}
              />
            )}
            {activeTab === 'comments' && (
              <CommentModerationDesk
                comments={comments}
                activeCommentId={activeComment?.id || null}
                isAutonomous={session.isAutonomous}
                onApproveAndSpeak={handleApproveAndSpeak}
                onSkipComment={(id) => {
                  setComments((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'skipped' } : c)));
                }}
                onFlagComment={(id, reason) => {
                  setComments((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, status: 'flagged', flaggedReason: reason } : c))
                  );
                }}
                onPinComment={(comment) => {
                  setActiveComment(comment);
                }}
                onUpdateReplyText={(id, newReply) => {
                  setComments((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, aiResponseArabic: newReply } : c))
                  );
                }}
                onInjectTestComment={(user, txt, isGift, gift) => injectNewComment(user, txt, isGift, gift)}
                onSpeakShoutout={(txt) => speakArabicPhrase(txt, 'enthusiastic')}
                lang={lang}
              />
            )}

            {activeTab === 'avatar' && (
              <AvatarVoiceStudio
                currentPersona={currentPersona}
                currentEmotion={currentEmotion}
                onSelectPersona={(p) => {
                  setCurrentPersona(p);
                  setSession((prev) => ({ ...prev, activePersonaId: p.id }));
                }}
                onUpdatePersona={(updates) => {
                  setCurrentPersona((prev) => ({ ...prev, ...updates }));
                }}
                onChangeEmotion={(em) => setCurrentEmotion(em)}
                onTestSpeech={(sample) => speakArabicPhrase(sample, currentEmotion)}
                lang={lang}
                elevenLabsKey={elevenLabsKey}
                onUpdateElevenLabsKey={setElevenLabsKey}
                elevenLabsVoiceId={elevenLabsVoiceId}
                onUpdateElevenLabsVoiceId={setElevenLabsVoiceId}
                isSpeaking={isSpeaking}
                audioLevel={audioLevel}
                onOpenImageReplacementModal={() => setIsImageReplacementModalOpen(true)}
                prosodySettings={prosodySettings}
                onUpdateProsodySettings={(updates) => {
                  setProsodySettings((prev) => ({ ...prev, ...updates }));
                  audioLipSyncEngine.updateProsodySettings(updates);
                }}
              />
            )}

            {activeTab === 'watchdog' && (
              <AutonomousWatchdogPanel
                session={session}
                health={health}
                onTriggerRecoveryTest={() => handleControlAction('reconnect')}
                lang={lang}
              />
            )}

            {activeTab === 'compliance' && (
              <TikTokCompliancePanel compliance={compliance} lang={lang} />
            )}

            {activeTab === 'analytics' && (
              <PerformanceAnalyticsDashboard session={session} lang={lang} />
            )}
          </div>
        </div>
      </main>

      {/* 3. CINEMATIC HIGHLIGHTS MODAL */}
      <CinematicHighlightsModal
        isOpen={isHighlightModalOpen}
        onClose={() => setIsHighlightModalOpen(false)}
        activePersona={currentPersona}
        onSpeakClip={(txt) => speakArabicPhrase(txt, 'enthusiastic')}
        isSpeaking={isSpeaking}
        lang={lang}
      />

      {/* 3.1 IMAGE REPLACEMENT MODAL (وضع استبدال وتخصيص صورة المضيفة) */}
      <ImageReplacementModal
        isOpen={isImageReplacementModalOpen}
        onClose={() => setIsImageReplacementModalOpen(false)}
        currentPersona={currentPersona}
        onUpdatePersona={(updates) => {
          setCurrentPersona((prev) => ({ ...prev, ...updates }));
        }}
        onTestSpeech={(sample) => speakArabicPhrase(sample, currentEmotion)}
        lang={lang}
        lipCalibration={lipCalibration}
        onUpdateLipCalibration={(calib) => {
          setLipCalibration((prev) => ({ ...prev, ...calib }));
        }}
        pipOverlay={pipOverlay}
        onUpdatePipOverlay={setPipOverlay}
      />

      {/* 4. FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-3 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            {lang === 'ar'
              ? 'استوديو أحـلام • نظام البث المباشر الذكي لمضيفات تيك توك الافتراضيات • متوافق مع إرشادات المجتمع والذكاء الاصطناعي'
              : 'Ahlam Live Studio • Official TikTok AI Livestream Host Management Engine • Platform Policy Compliant'}
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Powered by Gemini Arabic NLP & Audio Lip-Sync Engine
          </span>
        </div>
      </footer>
    </div>
  );
}
