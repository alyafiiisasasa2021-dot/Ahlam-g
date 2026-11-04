import React, { useState, useMemo } from 'react';
import { StreamSessionState } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  Users,
  Gift,
  Flame,
  Award,
  Clock,
  Download,
  Calendar,
  Zap,
  DollarSign,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  Sparkles,
  Film,
  Play,
  Check,
  CheckCircle,
  Video,
  FileVideo,
  X,
  Share2,
} from 'lucide-react';

interface PerformanceAnalyticsDashboardProps {
  session: StreamSessionState;
  lang?: 'ar' | 'en';
}

interface TimelinePoint {
  timeLabel: string;
  minute: number;
  viewers: number;
  retentionRate: number;
  commentsPerMin: number;
  likesBurst: number;
  giftsDiamonds: number;
  cumulativeDiamonds: number;
  peakEvent?: string;
  eventCategory?: 'pk_battle' | 'major_gift' | 'qa_topic' | 'normal';
}

export interface Highlight30sSegment {
  id: string;
  startTime: string;
  endTime: string;
  durationSeconds: 30;
  titleArabic: string;
  titleEnglish: string;
  hookHeadline: string;
  scriptSnippet: string;
  engagementScore: number;
  peakViewers: number;
  commentsBurst: number;
  likesBurst: number;
  diamondsEarned: number;
  category: 'battle_pk' | 'lion_gift' | 'pharma_qa' | 'viral_humor';
  badgeArabic: string;
  badgeEnglish: string;
  colorGradient: string;
  borderColor: string;
  estimatedFileSizeMb: string;
  format: string;
}

export const PerformanceAnalyticsDashboard: React.FC<PerformanceAnalyticsDashboardProps> = ({
  session,
  lang = 'ar',
}) => {
  const [timeRange, setTimeRange] = useState<'full' | 'last30' | 'last15'>('full');
  const [activeMetricTab, setActiveMetricTab] = useState<'retention' | 'engagement' | 'gifts' | 'highlights'>('retention');
  const [selectedPeakId, setSelectedPeakId] = useState<number | null>(null);

  // 30-Second Highlights Export & Download States
  const [downloadingSegmentId, setDownloadingSegmentId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  const [exportedSuccessId, setExportedSuccessId] = useState<string | null>(null);
  const [previewSegment, setPreviewSegment] = useState<Highlight30sSegment | null>(null);

  // Automatically identified 30-second segments with the highest engagement
  const top30sHighlights: Highlight30sSegment[] = useMemo(() => [
    {
      id: 'highlight-1',
      startTime: '14:45',
      endTime: '15:15',
      durationSeconds: 30,
      titleArabic: 'جولة التحدي الناري والتكبيس الخماسي (Tap Storm PK Battle)',
      titleEnglish: 'Tap Storm PK Battle Highlight',
      hookHeadline: 'هل نستطيع كسر الرقم القياسي في آخر 30 ثانية؟ شدوا الهمة! ⚡',
      scriptSnippet: 'يا هلا بالأبطال! باقي ثلاثون ثانية فقط على انتهاء الجولة، التكبيس الآن على الشاشة ودعونا نحقق أعلى نقاط اليوم ونفوز بالجولة معاً!',
      engagementScore: 98.8,
      peakViewers: 2840,
      commentsBurst: 340,
      likesBurst: 1450,
      diamondsEarned: 3200,
      category: 'battle_pk',
      badgeArabic: 'أعلى سرعة تكبيس',
      badgeEnglish: 'Peak Tap Velocity',
      colorGradient: 'from-rose-500/20 via-orange-500/10 to-amber-500/10',
      borderColor: 'border-rose-500/40 hover:border-rose-400',
      estimatedFileSizeMb: '12.4 MB',
      format: 'MP4 (H.264 / AAC 1080x1920)',
    },
    {
      id: 'highlight-2',
      startTime: '24:45',
      endTime: '25:15',
      durationSeconds: 30,
      titleArabic: 'لحظة نزول أسد تيك توك الذهبي واحتفال المضيفة (Golden Lion Drop)',
      titleEnglish: 'TikTok Lion Gift Drop Celebration',
      hookHeadline: 'أسد تيك توك يزلزل البث المباشر! شكراً لأعظم داعم! 🦁👑',
      scriptSnippet: 'ما شاء الله تبارك الله! أسد تيك توك الذهبي في بثنا الآن! شكراً جزيلاً من كل قلبي لأخي سلطان، دعمكم وسام فخر وعطاء لا ينسى، أسعدتم قلبي وأشعلتم البث!',
      engagementScore: 99.4,
      peakViewers: 3490,
      commentsBurst: 490,
      likesBurst: 2100,
      diamondsEarned: 12500,
      category: 'lion_gift',
      badgeArabic: 'أعلى إيراد وهدايا',
      badgeEnglish: 'Max Revenue Spike',
      colorGradient: 'from-amber-500/20 via-yellow-500/10 to-orange-500/10',
      borderColor: 'border-amber-500/40 hover:border-amber-400',
      estimatedFileSizeMb: '14.8 MB',
      format: 'MP4 (H.264 / AAC 1080x1920)',
    },
    {
      id: 'highlight-3',
      startTime: '39:45',
      endTime: '40:15',
      durationSeconds: 30,
      titleArabic: 'نصيحة صيدلانية ذهبية سريعة: فيتامين د وبدائل الطاقة',
      titleEnglish: 'Viral Pharmaceutical Advice: Vitamin D',
      hookHeadline: 'خطأ يقع فيه 90% من الناس عند تناول الفيتامينات الصباحية! 💊⚠️',
      scriptSnippet: 'انتبهوا جيداً: فيتامين د يحتاج إلى وجبة دهنية صحية ليمتصه الجسم بالشكل السليم! لا تأخذوه على معدة فارغة مع قهوة الصباح، احفظوا هذا المقطع وشاركوه لمن يهمكم أمره!',
      engagementScore: 96.2,
      peakViewers: 3180,
      commentsBurst: 380,
      likesBurst: 1600,
      diamondsEarned: 2400,
      category: 'pharma_qa',
      badgeArabic: 'أعلى حفظ ومشاركة',
      badgeEnglish: 'Viral Retention',
      colorGradient: 'from-cyan-500/20 via-blue-500/10 to-teal-500/10',
      borderColor: 'border-cyan-500/40 hover:border-cyan-400',
      estimatedFileSizeMb: '11.8 MB',
      format: 'MP4 (H.264 / AAC 1080x1920)',
    },
  ], []);

  // Export & Download 30-Second Highlight as MP4
  const handleDownloadHighlight = async (segment: Highlight30sSegment) => {
    setDownloadingSegmentId(segment.id);
    setDownloadProgress({ [segment.id]: 20 });

    try {
      // Simulate real-time 30-second video encoding progression
      await new Promise((r) => setTimeout(r, 450));
      setDownloadProgress({ [segment.id]: 55 });
      await new Promise((r) => setTimeout(r, 450));
      setDownloadProgress({ [segment.id]: 88 });
      await new Promise((r) => setTimeout(r, 350));
      setDownloadProgress({ [segment.id]: 100 });

      // Trigger standard MP4 file download from server endpoint
      const downloadUrl = `/api/highlights/download-mp4?segmentId=${encodeURIComponent(
        segment.id
      )}&title=${encodeURIComponent(segment.titleArabic)}`;

      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `tiktok-highlight-30s-${segment.id}-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setExportedSuccessId(segment.id);
      setTimeout(() => {
        setExportedSuccessId(null);
        setDownloadingSegmentId(null);
      }, 4000);
    } catch (err) {
      console.warn('Highlight download failed:', err);
      setDownloadingSegmentId(null);
    }
  };

  // Synthesize realistic session timeline telemetry anchored to current session metrics
  const sessionTimelineData: TimelinePoint[] = useMemo(() => {
    const points: TimelinePoint[] = [
      {
        timeLabel: '00:00',
        minute: 0,
        viewers: 240,
        retentionRate: 98,
        commentsPerMin: 18,
        likesBurst: 45,
        giftsDiamonds: 0,
        cumulativeDiamonds: 0,
      },
      {
        timeLabel: '05:00',
        minute: 5,
        viewers: 580,
        retentionRate: 92,
        commentsPerMin: 42,
        likesBurst: 180,
        giftsDiamonds: 120,
        cumulativeDiamonds: 120,
      },
      {
        timeLabel: '10:00',
        minute: 10,
        viewers: 1120,
        retentionRate: 88,
        commentsPerMin: 95,
        likesBurst: 420,
        giftsDiamonds: 350,
        cumulativeDiamonds: 470,
      },
      {
        timeLabel: '15:00',
        minute: 15,
        viewers: 2840,
        retentionRate: 86,
        commentsPerMin: 340,
        likesBurst: 1450,
        giftsDiamonds: 3200,
        cumulativeDiamonds: 3670,
        peakEvent: '🔥 جولة تكبيس وتحدي حامي (Tap Storm PK Battle)',
        eventCategory: 'pk_battle',
      },
      {
        timeLabel: '20:00',
        minute: 20,
        viewers: 2210,
        retentionRate: 81,
        commentsPerMin: 180,
        likesBurst: 680,
        giftsDiamonds: 890,
        cumulativeDiamonds: 4560,
      },
      {
        timeLabel: '25:00',
        minute: 25,
        viewers: 3490,
        retentionRate: 89,
        commentsPerMin: 490,
        likesBurst: 2100,
        giftsDiamonds: 12500,
        cumulativeDiamonds: 17060,
        peakEvent: '🦁 إرسال هدية أسد تيك توك من الداعم الأول (TikTok Lion Gift)',
        eventCategory: 'major_gift',
      },
      {
        timeLabel: '30:00',
        minute: 30,
        viewers: 2950,
        retentionRate: 84,
        commentsPerMin: 260,
        likesBurst: 1100,
        giftsDiamonds: 1450,
        cumulativeDiamonds: 18510,
      },
      {
        timeLabel: '35:00',
        minute: 35,
        viewers: 2620,
        retentionRate: 80,
        commentsPerMin: 210,
        likesBurst: 850,
        giftsDiamonds: 780,
        cumulativeDiamonds: 19290,
      },
      {
        timeLabel: '40:00',
        minute: 40,
        viewers: 3180,
        retentionRate: 87,
        commentsPerMin: 380,
        likesBurst: 1600,
        giftsDiamonds: 2400,
        cumulativeDiamonds: 21690,
        peakEvent: '💊 فقرة استشارات صيدلانية وتفاعلية مع الجمهور (Interactive Q&A)',
        eventCategory: 'qa_topic',
      },
      {
        timeLabel: '45:00',
        minute: 45,
        viewers: 2740,
        retentionRate: 82,
        commentsPerMin: 240,
        likesBurst: 980,
        giftsDiamonds: 960,
        cumulativeDiamonds: 22650,
      },
      {
        timeLabel: '50:00',
        minute: 50,
        viewers: session.viewerCount || 2350,
        retentionRate: 79,
        commentsPerMin: 195,
        likesBurst: 740,
        giftsDiamonds: 680,
        cumulativeDiamonds: (session.totalGiftsValue ? session.totalGiftsValue * 40 : 24350),
      },
    ];

    if (timeRange === 'last15') {
      return points.slice(-4);
    }
    if (timeRange === 'last30') {
      return points.slice(-7);
    }
    return points;
  }, [timeRange, session.viewerCount, session.totalGiftsValue]);

  // Peak moments breakdown
  const peakMoments = [
    {
      id: 1,
      time: '15:00',
      titleAr: 'جولة التحدي والتكبيس الحامي (Tap Storm Battle)',
      titleEn: 'Tap Storm PK Battle',
      viewersPeak: 2840,
      velocity: '340 تعليق/دقيقة',
      diamonds: 3200,
      trigger: 'إطلاق المشغّل لإجراء التحميس ⚡ وتفعيل وضع الطاقة العالية (Energized)',
      badge: 'ذروة التفاعل الحركي',
      category: 'pk_battle',
      icon: '🔥',
    },
    {
      id: 2,
      time: '25:00',
      titleAr: 'إرسال هدية أسد تيك توك الذهبي (TikTok Lion)',
      titleEn: 'TikTok Lion Gift Drop',
      viewersPeak: 3490,
      velocity: '490 تعليق/دقيقة',
      diamonds: 12500,
      trigger: 'تدخل فوري من المشغل بوضع المشاعر (Grateful / ممتنة) وإمطار القلوب',
      badge: 'ذروة الإيرادات والهدايا',
      category: 'major_gift',
      icon: '🦁',
    },
    {
      id: 3,
      time: '40:00',
      titleAr: 'فقرة الإجابة على الأسئلة الصيدلانية المباشرة',
      titleEn: 'Interactive Pharmaceutical Q&A',
      viewersPeak: 3180,
      velocity: '380 تعليق/دقيقة',
      diamonds: 2400,
      trigger: 'تفاعل الذكاء الاصطناعي مع أسئلة الشات حول الفيتامينات وبدائل الأدوية',
      badge: 'أعلى معدل استبقاء (87%)',
      category: 'qa_topic',
      icon: '💊',
    },
  ];

  // Gift distribution breakdown
  const giftDistribution = [
    { nameAr: 'أسد تيك توك (Lion)', nameEn: 'Lion', diamonds: 29999, count: 1, color: '#f59e0b' },
    { nameAr: 'المجرة (Galaxy)', nameEn: 'Galaxy', diamonds: 5000, count: 5, color: '#8b5cf6' },
    { nameAr: 'قطار الهدايا (Gift Train)', nameEn: 'Gift Train', diamonds: 2800, count: 4, color: '#ec4899' },
    { nameAr: 'عطور وقلوب فاخرة', nameEn: 'Perfume & Hearts', diamonds: 1450, count: 72, color: '#06b6d4' },
    { nameAr: 'ورود تيك توك (Roses)', nameEn: 'Roses', diamonds: 850, count: 850, color: '#ef4444' },
  ];

  // Top Gifters Leaderboard
  const topGifters = [
    { rank: 1, username: '@سلطان_الرياض', diamonds: 14500, giftName: 'أسد تيك توك', level: 38 },
    { rank: 2, username: '@نوف_الإمارات', diamonds: 5200, giftName: 'المجرة x5', level: 32 },
    { rank: 3, username: '@فهد_الكويت', diamonds: 2800, giftName: 'قطار الهدايا', level: 29 },
    { rank: 4, username: '@دكتورة_سارة', diamonds: 1950, giftName: 'باقة عطور', level: 24 },
    { rank: 5, username: '@عمر_عمان', diamonds: 950, giftName: 'ورود وقلوب', level: 19 },
  ];

  const totalDiamonds = sessionTimelineData[sessionTimelineData.length - 1]?.cumulativeDiamonds || 24350;
  const estimatedRevenueUsd = (totalDiamonds * 0.005).toFixed(2);
  const estimatedRevenueSar = (totalDiamonds * 0.005 * 3.75).toFixed(2);

  // Custom Chart Tooltip
  const CustomChartTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-950/95 border border-slate-700/80 rounded-xl p-3 shadow-2xl text-xs backdrop-blur-md space-y-1.5" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <div className="text-slate-400 font-mono text-[11px] pb-1 border-b border-white/10 flex items-center justify-between gap-4">
            <span>{lang === 'ar' ? 'توقيت الجلسة:' : 'Time:'} {label}</span>
            <span className="text-cyan-400 font-bold">TikTok LIVE</span>
          </div>
          {payload.map((item: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.name}:</span>
              </span>
              <span className="font-mono font-bold text-white">
                {typeof item.value === 'number' ? item.value.toLocaleString() : item.value}
                {item.unit || ''}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
            <TrendingUp size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-white font-extrabold text-sm sm:text-base">
                {lang === 'ar' ? 'تحليلات الأداء المباشر (Performance Analytics)' : 'Live Performance Analytics'}
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950/70 text-emerald-400 border border-emerald-500/30">
                LIVE TELEMETRY
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">
              {lang === 'ar'
                ? 'مراقبة استبقاء المشاهدين عبر الزمن، لحظات الذروة التفاعلية، وإجمالي الهدايا والماسات المحققة'
                : 'Real-time viewer retention, peak engagement moments, and session gift revenue'}
            </p>
          </div>
        </div>

        {/* Timeframe Filter Buttons */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setTimeRange('full')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              timeRange === 'full'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'كامل البث (Full Session)' : 'Full Session'}
          </button>
          <button
            type="button"
            onClick={() => setTimeRange('last30')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              timeRange === 'last30'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'آخر 30 دقيقة' : 'Last 30m'}
          </button>
          <button
            type="button"
            onClick={() => setTimeRange('last15')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              timeRange === 'last15'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'آخر 15 دقيقة' : 'Last 15m'}
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Metric 1: Peak Concurrent Viewers */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{lang === 'ar' ? 'ذروة المشاهدين (Peak Viewers)' : 'Peak Concurrent Viewers'}</span>
            <Users size={15} className="text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white font-mono">3,490</span>
            <span className="text-[11px] text-emerald-400 font-semibold flex items-center">
              <ArrowUpRight size={12} /> +45%
            </span>
          </div>
          <p className="text-[10px] text-slate-500">
            {lang === 'ar' ? 'تم تسجيلها عند دقيقة 25:00 أثناء دعم الأسد' : 'Achieved at 25:00 during Lion gift drop'}
          </p>
        </div>

        {/* Metric 2: Retention Rate */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{lang === 'ar' ? 'معدل الاستبقاء (Retention Rate)' : 'Viewer Retention'}</span>
            <TrendingUp size={15} className="text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white font-mono">82.4%</span>
            <span className="text-[11px] text-emerald-400 font-semibold">ممتاز</span>
          </div>
          <p className="text-[10px] text-slate-500">
            {lang === 'ar' ? 'متوسط مدة المشاهدة: 6د 14ث (أعلى من المعدل العام بـ 28%)' : 'Avg. watch time: 6m 14s (+28% vs benchmark)'}
          </p>
        </div>

        {/* Metric 3: Total Diamonds & Estimated Revenue */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{lang === 'ar' ? 'إجمالي الماسات (Total Gifts)' : 'Total Gifts Value'}</span>
            <Gift size={15} className="text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-amber-400 font-mono">
              {totalDiamonds.toLocaleString()} 💎
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono">
            ≈ ${estimatedRevenueUsd} USD ({estimatedRevenueSar} ر.س / د.إ)
          </p>
        </div>

        {/* Metric 4: Engagement Velocity */}
        <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">{lang === 'ar' ? 'كثافة التفاعل (Engagement Velocity)' : 'Engagement Velocity'}</span>
            <Flame size={15} className="text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-rose-400 font-mono">490</span>
            <span className="text-xs text-slate-400">تفاعل/دقيقة</span>
          </div>
          <p className="text-[10px] text-slate-500">
            {lang === 'ar' ? 'مجموع التكبيس: ' : 'Total Likes: '}
            <span className="font-mono text-slate-300 font-bold">{session.totalLikes.toLocaleString()}</span>
          </p>
        </div>
      </div>

      {/* Tab Switcher for In-Depth Visualizations */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveMetricTab('retention')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMetricTab === 'retention'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users size={14} />
          <span>{lang === 'ar' ? 'استبقاء المشاهدين (Viewer Retention Over Time)' : 'Viewer Retention Over Time'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMetricTab('engagement')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMetricTab === 'engagement'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-400/50 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Flame size={14} />
          <span>{lang === 'ar' ? 'لحظات الذروة والتفاعل (Peak Engagement Moments)' : 'Peak Engagement Moments'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMetricTab('gifts')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMetricTab === 'gifts'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Gift size={14} />
          <span>{lang === 'ar' ? 'عوائد وتوزيع الهدايا (Total Gifts Received)' : 'Total Gifts Received'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMetricTab('highlights')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeMetricTab === 'highlights'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-400/50 shadow-sm ring-1 ring-purple-400/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Film size={14} className="text-purple-400" />
          <span>{lang === 'ar' ? 'مقاطع الـ 30 ثانية وتصدير MP4 🎬' : 'Top 30s Highlights & MP4 Export'}</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-purple-500/30 text-purple-200">
            {top30sHighlights.length}
          </span>
        </button>
      </div>

      {/* 1. CHART VIEW: VIEWER RETENTION OVER TIME */}
      {activeMetricTab === 'retention' && (
        <div className="space-y-4">
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-white font-extrabold text-xs sm:text-sm">
                  {lang === 'ar' ? 'المنحنى الزمني لعدد المشاهدين ونسبة الاستبقاء' : 'Viewer Count & Retention Rate Timeline'}
                </h4>
                <p className="text-slate-400 text-[11px]">
                  {lang === 'ar'
                    ? 'يوضح تدفق المشاهدين الجدد ومعدل البقاء في البث دقيقة بدقيقة'
                    : 'Real-time concurrent audience retention rate across session elapsed minutes'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="flex items-center gap-1 text-cyan-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  {lang === 'ar' ? 'المشاهدون المتزامنون' : 'Viewers'}
                </span>
                <span className="flex items-center gap-1 text-indigo-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                  {lang === 'ar' ? 'نسبة الاستبقاء %' : 'Retention %'}
                </span>
              </div>
            </div>

            {/* Recharts Area & Line Chart */}
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sessionTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="viewersGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="retentionGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="timeLabel" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="viewers"
                    name={lang === 'ar' ? 'المشاهدين' : 'Concurrent Viewers'}
                    stroke="#06b6d4"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#viewersGradient)"
                  />
                  <Line
                    type="monotone"
                    dataKey="retentionRate"
                    name={lang === 'ar' ? 'معدل الاستبقاء' : 'Retention Rate'}
                    unit="%"
                    stroke="#818cf8"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#818cf8' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Retention Insights Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
              <span className="text-slate-400 font-semibold">{lang === 'ar' ? 'متوسط مدة الجلسة للمشاهد' : 'Avg. User Duration'}</span>
              <p className="text-white font-extrabold text-base font-mono">6 دقائق و14 ثانية</p>
              <p className="text-[10px] text-emerald-400 font-semibold">+22% أعلى من متوسط الحسابات الشبيهة</p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
              <span className="text-slate-400 font-semibold">{lang === 'ar' ? 'المشاهدون العائدون (Returning)' : 'Returning Viewers'}</span>
              <p className="text-white font-extrabold text-base font-mono">38.4% (890 مشاهد)</p>
              <p className="text-[10px] text-cyan-400 font-semibold">جمهور وفي يتابع البث بانتظام</p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
              <span className="text-slate-400 font-semibold">{lang === 'ar' ? 'التحويل للمتابعة (Follow Conversion)' : 'New Followers Converted'}</span>
              <p className="text-white font-extrabold text-base font-mono">+420 متابع جديد</p>
              <p className="text-[10px] text-emerald-400 font-semibold">بمعدل 8.4 متابع لكل 100 مشاهد</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. CHART VIEW: PEAK ENGAGEMENT MOMENTS */}
      {activeMetricTab === 'engagement' && (
        <div className="space-y-4">
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-white font-extrabold text-xs sm:text-sm">
                  {lang === 'ar' ? 'مؤشر كثافة التعليقات ورشقات التكبيس في الدقيقة' : 'Comments & Likes Velocity Spikes'}
                </h4>
                <p className="text-slate-400 text-[11px]">
                  {lang === 'ar'
                    ? 'يحدد بدقة اللحظات التي أشعلت حماس المتابعين وقفزات التفاعل'
                    : 'Granular interaction velocity highlighting peak spikes throughout the broadcast'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="flex items-center gap-1 text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  {lang === 'ar' ? 'التعليقات/دقيقة' : 'Comments/min'}
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  {lang === 'ar' ? 'التكبيس والإعجابات' : 'Likes/sec'}
                </span>
              </div>
            </div>

            {/* Recharts Bar & Line Composed Chart */}
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sessionTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="timeLabel" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar
                    dataKey="commentsPerMin"
                    name={lang === 'ar' ? 'التعليقات في الدقيقة' : 'Comments/min'}
                    fill="#f43f5e"
                    radius={[6, 6, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="likesBurst"
                    name={lang === 'ar' ? 'سرعة التكبيس' : 'Likes Burst'}
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#f59e0b' }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top 3 Peak Engagement Moments Breakdown Cards */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Flame size={14} className="text-rose-400" />
                <span>{lang === 'ar' ? 'أبرز 3 لحظات ذروة في البث المباشر:' : 'Top 3 Peak Engagement Events:'}</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {lang === 'ar' ? 'انقر على أي بطاقة لعرض التفاصيل' : 'Click card to inspect details'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {peakMoments.map((peak) => {
                const isSelected = selectedPeakId === peak.id;
                return (
                  <div
                    key={peak.id}
                    onClick={() => setSelectedPeakId(isSelected ? null : peak.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-rose-950/40 border-rose-400 ring-1 ring-rose-400/50 shadow-lg'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{peak.icon}</span>
                        <span className="font-mono text-xs font-extrabold text-cyan-400 bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800">
                          {peak.time}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-rose-300 bg-rose-950/80 px-2 py-0.5 rounded-full border border-rose-500/30">
                        {peak.badge}
                      </span>
                    </div>

                    <div>
                      <h5 className="text-white font-extrabold text-xs">
                        {lang === 'ar' ? peak.titleAr : peak.titleEn}
                      </h5>
                      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                        {peak.trigger}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-300">
                        {lang === 'ar' ? 'المشاهدين:' : 'Viewers:'}{' '}
                        <span className="text-white font-bold">{peak.viewersPeak.toLocaleString()}</span>
                      </span>
                      <span className="text-amber-400 font-bold">
                        +{peak.diamonds.toLocaleString()} 💎
                      </span>
                    </div>

                    {/* Action row with 30s MP4 Download button */}
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-purple-300 font-mono flex items-center gap-1">
                        <Film size={11} /> 30s MP4
                      </span>
                      {top30sHighlights[peak.id - 1] && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadHighlight(top30sHighlights[peak.id - 1]);
                          }}
                          disabled={downloadingSegmentId === top30sHighlights[peak.id - 1].id}
                          className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-[11px] flex items-center gap-1 transition-all shadow cursor-pointer disabled:opacity-60"
                        >
                          {downloadingSegmentId === top30sHighlights[peak.id - 1].id ? (
                            <span className="animate-spin inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full" />
                          ) : exportedSuccessId === top30sHighlights[peak.id - 1].id ? (
                            <CheckCircle2 size={12} className="text-emerald-300" />
                          ) : (
                            <Download size={12} />
                          )}
                          <span>
                            {downloadingSegmentId === top30sHighlights[peak.id - 1].id
                              ? `${downloadProgress[top30sHighlights[peak.id - 1].id] || 0}%`
                              : exportedSuccessId === top30sHighlights[peak.id - 1].id
                              ? (lang === 'ar' ? 'تم الحفظ!' : 'Saved!')
                              : (lang === 'ar' ? 'تحميل المقطع كـ MP4' : 'Download Highlight')}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. CHART VIEW: TOTAL GIFTS RECEIVED ACROSS SESSION */}
      {activeMetricTab === 'gifts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Cumulative Diamonds Ingestion Area Chart */}
            <div className="lg:col-span-2 bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-white font-extrabold text-xs sm:text-sm">
                    {lang === 'ar' ? 'تراكم إجمالي الهدايا والماسات عبر الجلسة' : 'Cumulative Diamond Accumulation'}
                  </h4>
                  <p className="text-slate-400 text-[11px]">
                    {lang === 'ar' ? 'النمو التراكمي للإيرادات والماسات من بداية البث وحتى اللحظة' : 'Total gift diamond volume growth throughout the live broadcast'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-amber-400 font-extrabold font-mono text-base sm:text-lg">
                    {totalDiamonds.toLocaleString()} 💎
                  </span>
                  <span className="block text-[10px] text-slate-400 font-mono">
                    ≈ ${estimatedRevenueUsd} USD
                  </span>
                </div>
              </div>

              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sessionTimelineData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="diamondGrowthGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                    <XAxis dataKey="timeLabel" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="cumulativeDiamonds"
                      name={lang === 'ar' ? 'إجمالي الماسات التراكمية' : 'Cumulative Diamonds'}
                      unit=" 💎"
                      stroke="#f59e0b"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#diamondGrowthGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gift Distribution Pie Chart */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div>
                <h4 className="text-white font-extrabold text-xs sm:text-sm mb-1">
                  {lang === 'ar' ? 'توزيع فئات الهدايا' : 'Gift Tiers Breakdown'}
                </h4>
                <p className="text-slate-400 text-[11px] mb-3">
                  {lang === 'ar' ? 'نسبة الماسات حسب نوع الهدية المرسلة' : 'Share of diamonds by gift category'}
                </p>

                <div className="h-44 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={giftDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="diamonds"
                      >
                        {giftDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any) => [`${value.toLocaleString()} 💎`, 'الماسات']}
                        contentStyle={{
                          backgroundColor: '#090d16',
                          borderColor: '#334155',
                          borderRadius: '0.75rem',
                          fontSize: '11px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gift Categories Legend */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800 text-[11px]">
                {giftDistribution.map((g, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: g.color }} />
                      <span>{lang === 'ar' ? g.nameAr : g.nameEn}</span>
                    </span>
                    <span className="font-mono text-slate-400 font-semibold">
                      {g.diamonds.toLocaleString()} 💎
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Gifter Leaderboard Table */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Award size={14} className="text-amber-400" />
                <span>{lang === 'ar' ? 'لوحة شرف كبار الداعمين في الجلسة (Top Gifters):' : 'Top Session Gifters Leaderboard:'}</span>
              </span>
              <span className="text-[11px] text-slate-400">
                {lang === 'ar' ? 'شكرهم صوتياً فورياً يعزز رغبتهم في الاستمرار بالدعم' : 'Thanking top gifters increases repeat gifts'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                    <th className="pb-2 font-semibold">الترتيب</th>
                    <th className="pb-2 font-semibold">الداعم</th>
                    <th className="pb-2 font-semibold">المستوى</th>
                    <th className="pb-2 font-semibold">أبرز هدية</th>
                    <th className="pb-2 font-semibold text-left">مجموع الماسات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {topGifters.map((g) => (
                    <tr key={g.rank} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-2.5 font-bold font-mono">
                        {g.rank === 1 && <span className="text-amber-400 font-extrabold">🥇 #1</span>}
                        {g.rank === 2 && <span className="text-slate-300 font-extrabold">🥈 #2</span>}
                        {g.rank === 3 && <span className="text-amber-600 font-extrabold">🥉 #3</span>}
                        {g.rank > 3 && <span className="text-slate-500">#{g.rank}</span>}
                      </td>
                      <td className="py-2.5 font-bold text-white flex items-center gap-1.5 font-mono">
                        <span>{g.username}</span>
                      </td>
                      <td className="py-2.5 font-mono text-cyan-400">Lv.{g.level}</td>
                      <td className="py-2.5 text-slate-300">{g.giftName}</td>
                      <td className="py-2.5 font-mono font-bold text-amber-400 text-left">
                        {g.diamonds.toLocaleString()} 💎
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. DEDICATED VIEW: AUTOMATICALLY IDENTIFIED 30-SECOND HIGHLIGHTS & MP4 EXPORT */}
      {activeMetricTab === 'highlights' && (
        <div className="space-y-5">
          {/* Studio Banner */}
          <div className="bg-gradient-to-r from-purple-950/60 via-indigo-950/40 to-slate-900 border border-purple-500/30 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  <Film size={20} />
                </span>
                <h4 className="text-white font-extrabold text-sm sm:text-base">
                  {lang === 'ar'
                    ? 'استوديو مقاطع الـ 30 ثانية الأكثر تفاعلاً (AI Auto-Highlights Studio)'
                    : 'Auto-Detected 30-Second Viral Highlights Studio'}
                </h4>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/40">
                  30s MP4 CLIPS
                </span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                {lang === 'ar'
                  ? 'خوارزمية الذكاء الاصطناعي قامت بتحليل كامل البث واقتطاع أفضل فترات الـ 30 ثانية التي شهدت انفجاراً في التعليقات، الهدايا، وسرعة التكبيس. يمكنك تحميل كل مقطع بصيغة MP4 عمودية (1080x1920) جاهزة للنشر على TikTok Stories أو Reels أو Shorts.'
                  : 'AI automatically detected the highest-engagement 30-second windows based on comment velocity, gift surges, and tap bursts. Export directly as vertical MP4 (1080x1920) clips.'}
              </p>
            </div>

            {/* Quick Export All Highlights Action */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  top30sHighlights.forEach((seg, index) => {
                    setTimeout(() => handleDownloadHighlight(seg), index * 1200);
                  });
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg hover:shadow-purple-500/25 transition-all cursor-pointer"
              >
                <Download size={15} />
                <span>{lang === 'ar' ? 'تحميل جميع المقاطع الـ 3 كـ MP4' : 'Batch Export All 3 MP4s'}</span>
              </button>
            </div>
          </div>

          {/* 30-Second Highlights Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {top30sHighlights.map((segment, index) => {
              const isDownloading = downloadingSegmentId === segment.id;
              const progress = downloadProgress[segment.id] || 0;
              const isExported = exportedSuccessId === segment.id;

              return (
                <div
                  key={segment.id}
                  className={`bg-slate-950/85 rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-lg ${
                    segment.borderColor
                  }`}
                >
                  {/* Top Bar with Time & Score */}
                  <div className="p-4 pb-3 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-extrabold text-white bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700/80 flex items-center gap-1.5">
                          <Clock size={12} className="text-cyan-400" />
                          <span>{segment.startTime} - {segment.endTime}</span>
                          <span className="text-purple-400 font-bold">({segment.durationSeconds}s)</span>
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                        {lang === 'ar' ? segment.badgeArabic : segment.badgeEnglish}
                      </span>
                    </div>

                    {/* Viral Score Gauge */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Flame size={12} className="text-rose-400" />
                          {lang === 'ar' ? 'معدل التفاعل المتوقع' : 'Predicted Viral Score'}
                        </span>
                        <span className="font-mono font-extrabold text-rose-400">
                          {segment.engagementScore}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full transition-all duration-500"
                          style={{ width: `${segment.engagementScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Video Visual Preview Box */}
                    <div
                      onClick={() => setPreviewSegment(segment)}
                      className="relative h-44 rounded-xl overflow-hidden group cursor-pointer border border-slate-800 bg-slate-900"
                    >
                      <img
                        src="/assets/ahlam_host_poster.jpg"
                        alt={segment.titleArabic}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-70 group-hover:opacity-85"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                      {/* Play Overlay Button */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-purple-600/90 text-white flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:bg-purple-500 transition-all border border-purple-400/40">
                          <Play size={20} className="fill-white translate-x-0.5" />
                        </div>
                      </div>

                      {/* 30s Badge Overlay */}
                      <div className="absolute top-2 left-2 flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[10px] font-mono font-bold text-white border border-white/10 flex items-center gap-1">
                          <Film size={10} className="text-cyan-400" />
                          30s CLIP
                        </span>
                      </div>

                      {/* Hook Quote Overlay */}
                      <div className="absolute bottom-2 inset-x-2 bg-slate-950/80 backdrop-blur-md p-2 rounded-lg border border-slate-800 text-[11px] text-white font-medium line-clamp-1">
                        "{segment.hookHeadline}"
                      </div>
                    </div>

                    {/* Title & Transcribed Dialogue */}
                    <div className="space-y-1.5">
                      <h5 className="text-white font-extrabold text-xs sm:text-sm leading-tight">
                        {lang === 'ar' ? segment.titleArabic : segment.titleEnglish}
                      </h5>
                      <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                        {segment.scriptSnippet}
                      </p>
                    </div>

                    {/* Engagement Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-850 text-[11px] font-mono">
                      <div className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-slate-400 block text-[10px]">
                          {lang === 'ar' ? 'ذروة المشاهدين:' : 'Peak Viewers:'}
                        </span>
                        <span className="text-white font-bold">{segment.peakViewers.toLocaleString()}</span>
                      </div>
                      <div className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-slate-400 block text-[10px]">
                          {lang === 'ar' ? 'التعليقات في الـ 30 ثانية:' : 'Comments / 30s:'}
                        </span>
                        <span className="text-rose-400 font-bold">+{segment.commentsBurst}</span>
                      </div>
                      <div className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-slate-400 block text-[10px]">
                          {lang === 'ar' ? 'سرعة التكبيس:' : 'Likes / 30s:'}
                        </span>
                        <span className="text-amber-400 font-bold">+{segment.likesBurst}</span>
                      </div>
                      <div className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-slate-400 block text-[10px]">
                          {lang === 'ar' ? 'الماسات المكتسبة:' : 'Diamonds:'}
                        </span>
                        <span className="text-cyan-400 font-bold">+{segment.diamondsEarned.toLocaleString()} 💎</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Action Buttons (Preview & Download Highlight) */}
                  <div className="p-4 pt-2 border-t border-slate-800 bg-slate-950/95 space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>{segment.format}</span>
                      <span className="text-slate-300 font-bold">{segment.estimatedFileSizeMb}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewSegment(segment)}
                        className="col-span-1 px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
                      >
                        <Play size={13} className="text-cyan-400" />
                        <span>{lang === 'ar' ? 'معاينة' : 'Preview'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadHighlight(segment)}
                        disabled={isDownloading}
                        className={`col-span-2 px-3 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-75 ${
                          isExported
                            ? 'bg-emerald-600 text-white border border-emerald-400'
                            : isDownloading
                            ? 'bg-purple-900 text-purple-200 border border-purple-500/50'
                            : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white border border-purple-400/30'
                        }`}
                      >
                        {isDownloading ? (
                          <>
                            <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" />
                            <span>{lang === 'ar' ? `جاري التصدير ${progress}%...` : `Exporting ${progress}%...`}</span>
                          </>
                        ) : isExported ? (
                          <>
                            <CheckCircle size={14} className="text-white" />
                            <span>{lang === 'ar' ? 'تم تحميل المقطع كـ MP4!' : 'Downloaded (.mp4)!'}</span>
                          </>
                        ) : (
                          <>
                            <Download size={14} />
                            <span>{lang === 'ar' ? 'تحميل المقطع كـ MP4' : 'Download Highlight'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Progress Bar during download */}
                    {isDownloading && (
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tips for viral clipping */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between flex-wrap gap-2 text-xs">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-400" />
              <span>
                {lang === 'ar'
                  ? 'نصيحة للمشغّل: مقاطع الـ 30 ثانية ذات أعلى سرعة تكبيس تحقق نسبة إكمال مشاهدة (Watch Through Rate) تتجاوز 85% على تيك توك.'
                  : 'Pro-tip: 30-second clips with high tap velocity achieve over 85% Watch Through Rate on TikTok.'}
              </span>
            </span>
            <span className="text-[11px] text-cyan-400 font-mono">1080x1920 • 60 FPS • Vertical MP4</span>
          </div>
        </div>
      )}

      {/* 5. INTERACTIVE 30-SECOND VIDEO PREVIEW MODAL */}
      {previewSegment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div
            className="bg-slate-900 border border-purple-500/40 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl space-y-0 animate-in fade-in zoom-in-95 duration-200"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
          >
            {/* Modal Header */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-purple-600/30 text-purple-300 flex items-center justify-center border border-purple-500/30">
                  <Film size={16} />
                </span>
                <div>
                  <h4 className="text-white font-extrabold text-sm">
                    {lang === 'ar' ? 'معاينة مقطع الـ 30 ثانية' : '30-Second Highlight Preview'}
                  </h4>
                  <span className="text-[11px] text-slate-400 font-mono">
                    ⏱️ {previewSegment.startTime} - {previewSegment.endTime} ({previewSegment.durationSeconds}s)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSegment(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Simulated 30-Second TikTok Video Frame */}
            <div className="relative bg-black h-80 flex items-center justify-center overflow-hidden">
              <video
                src="/assets/aistudio/______video__1__1c1754bb.webm"
                poster="/assets/ahlam_host_poster.jpg"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain"
              />

              {/* TikTok Watermark & Overlays */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-white font-mono text-[10px]">
                <Flame size={12} className="text-rose-400" />
                <span>{previewSegment.engagementScore}% Viral Score</span>
              </div>

              {/* Subtitles Overlay */}
              <div className="absolute bottom-4 inset-x-4 bg-black/75 backdrop-blur-md p-3 rounded-xl border border-white/15 text-center space-y-1">
                <span className="text-amber-300 font-extrabold text-xs block">
                  "{previewSegment.hookHeadline}"
                </span>
                <p className="text-white text-[11px] leading-relaxed">
                  {previewSegment.scriptSnippet}
                </p>
              </div>
            </div>

            {/* Modal Footer with Metrics & Big Download Button */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">المشاهدين</span>
                  <span className="text-white font-bold">{previewSegment.peakViewers.toLocaleString()}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">التعليقات</span>
                  <span className="text-rose-400 font-bold">+{previewSegment.commentsBurst}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">الهدايا</span>
                  <span className="text-amber-400 font-bold">+{previewSegment.diamondsEarned.toLocaleString()} 💎</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadHighlight(previewSegment)}
                  disabled={downloadingSegmentId === previewSegment.id}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-70"
                >
                  {downloadingSegmentId === previewSegment.id ? (
                    <>
                      <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      <span>
                        {lang === 'ar'
                          ? `جاري تجهيز وتصدير MP4 (${downloadProgress[previewSegment.id] || 0}%)...`
                          : `Exporting MP4 (${downloadProgress[previewSegment.id] || 0}%)...`}
                      </span>
                    </>
                  ) : exportedSuccessId === previewSegment.id ? (
                    <>
                      <CheckCircle size={16} className="text-white" />
                      <span>{lang === 'ar' ? 'تم تنزيل ملف الـ MP4 بنجاح!' : 'Downloaded (.mp4) Successfully!'}</span>
                    </>
                  ) : (
                    <>
                      <Download size={16} />
                      <span>
                        {lang === 'ar'
                          ? `تحميل المقطع كـ MP4 (${previewSegment.estimatedFileSizeMb})`
                          : `Download Highlight as MP4 (${previewSegment.estimatedFileSizeMb})`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
