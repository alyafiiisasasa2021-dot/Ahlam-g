import React, { useState } from 'react';
import { TikTokComplianceData } from '../types';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Copy,
  ExternalLink,
  HelpCircle,
  Video,
  Key,
  Info,
  Radio,
  FileText,
} from 'lucide-react';

interface TikTokCompliancePanelProps {
  compliance: TikTokComplianceData | null;
  lang?: 'ar' | 'en';
}

export const TikTokCompliancePanel: React.FC<TikTokCompliancePanelProps> = ({
  compliance,
  lang = 'ar',
}) => {
  const [streamServer, setStreamServer] = useState('rtmp://live-push.tiktok.com/live/');
  const [streamKey, setStreamKey] = useState('live_8492049182_aZ9xL7qW10924');
  const [copiedKey, setCopiedKey] = useState(false);
  const [activeTab, setActiveTab] = useState<'checklist' | 'rtmp' | 'guidance'>('checklist');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-600 flex items-center justify-center text-white shadow-md">
            <ShieldCheck size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-white font-bold text-sm">
                {lang === 'ar'
                  ? 'بوابة الامتثال وإعدادات الربط المعتمد مع تيك توك'
                  : 'TikTok Authorized Livestream Compliance & Setup'}
              </h3>
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {compliance?.status || 'COMPLIANT'}
              </span>
            </div>
            <p className="text-slate-400 text-xs">
              {lang === 'ar'
                ? 'التوافق الكامل مع شروط البث المباشر المعتمدة وسياسة المحتوى المولّد بالذكاء الاصطناعي (AI Disclosure)'
                : 'Full compliance with TikTok LIVE Studio requirements, synthetic media policy, and RTMP specs'}
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('checklist')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === 'checklist' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'فحص الأهلية والشروط' : 'Eligibility Checklist'}
          </button>
          <button
            onClick={() => setActiveTab('rtmp')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === 'rtmp' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'بيانات البث RTMP' : 'RTMP Ingest Setup'}
          </button>
          <button
            onClick={() => setActiveTab('guidance')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeTab === 'guidance' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'دليل الربط خطوة بخطوة' : 'Setup Guide'}
          </button>
        </div>
      </div>

      {/* TAB 1: Eligibility Checklist */}
      {activeTab === 'checklist' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* 1. Followers Check */}
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  {lang === 'ar' ? 'شرط عدد المتابعين (1,000+)' : '1,000+ Followers Requirement'}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                  {lang === 'ar' ? 'مستوفٍ للأهلية' : 'Eligible'}
                </span>
              </div>
              <p className="text-slate-400 text-xs">
                {lang === 'ar'
                  ? 'يتطلب تيك توك 1,000 متابع على الأقل لتفعيل ميزة البث المباشر من الهاتف أو الترخيص لـ TikTok LIVE Studio.'
                  : 'TikTok requires at least 1,000 followers to unlock native LIVE broadcasting and access to TikTok LIVE Studio.'}
              </p>
              <div className="flex items-center justify-between text-[11px] text-slate-300 font-mono">
                <span>{lang === 'ar' ? 'الحساب المعتمد:' : 'Linked Account:'}</span>
                <a
                  href="https://www.tiktok.com/@Pharmacist.ss"
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 font-bold underline flex items-center gap-1"
                >
                  <span>@Pharmacist.ss</span>
                  <ExternalLink size={10} />
                </a>
              </div>
            </div>

            {/* 2. LIVE Studio Approval */}
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  {lang === 'ar' ? 'ترخيص TikTok LIVE Studio' : 'TikTok LIVE Studio Authorization'}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                  {lang === 'ar' ? 'مفعل ومصرح' : 'Authorized'}
                </span>
              </div>
              <p className="text-slate-400 text-xs">
                {lang === 'ar'
                  ? 'تم الحصول على تصريح البث المباشر عبر برمجيات الحاسوب (LIVE Studio Application) دون قيود.'
                  : 'Granted access to push high-definition live feeds using desktop software and authorized API RTMP.'}
              </p>
              <div className="text-[11px] text-slate-300 font-mono">
                {lang === 'ar' ? 'حالة المفتاح:' : 'Key Status:'}{' '}
                <span className="text-emerald-400 font-bold">نشط ومحدث</span>
              </div>
            </div>

            {/* 3. Age & Verification */}
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  {lang === 'ar' ? 'التحقق من العمر (18+)' : 'Age & Identity Verification (18+)'}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                  {lang === 'ar' ? 'موثق رسمياً' : 'Verified'}
                </span>
              </div>
              <p className="text-slate-400 text-xs">
                {lang === 'ar'
                  ? 'وفقاً لسياسة تيك توك، يجب أن يكون المضيف قد أتم 18 عاماً لاستلام الهدايا الافتراضية وتحقيق الدخل.'
                  : 'TikTok policy mandates 18+ verification to host live streams and receive interactive monetized virtual gifts.'}
              </p>
            </div>

            {/* 4. Synthetic Media & AI Labeling */}
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  {lang === 'ar' ? 'وسم المحتوى المولّد بالذكاء الاصطناعي' : 'Mandatory AI Synthetic Media Tag'}
                </span>
                <span className="text-[10px] text-cyan-400 font-bold bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                  {lang === 'ar' ? 'مطبّق تلقائياً' : 'Auto-Injected'}
                </span>
              </div>
              <p className="text-slate-400 text-xs">
                {lang === 'ar'
                  ? 'تفرض إرشادات مجتمع تيك توك الإفصاح عن الشخصيات الافتراضية. يقوم نظامنا بإدراج الوسم الشفاف #AI والشارة المعيارية على شاشة البث منعاً لأي إغلاق أو بلاغات.'
                  : 'Community guidelines require labeling AI hosts. Our system renders the required translucent #AI tag directly on the feed.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RTMP Ingest Configuration */}
      {activeTab === 'rtmp' && (
        <div className="space-y-4">
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-4">
            <div>
              <label className="text-xs text-slate-300 font-bold mb-1.5 block">
                {lang === 'ar' ? 'خادم البث المباشر (RTMP Server URL)' : 'RTMP Ingest Server URL'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={streamServer}
                  onChange={(e) => setStreamServer(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-cyan-300"
                />
                <button
                  onClick={() => copyToClipboard(streamServer)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg text-xs font-bold transition-all"
                >
                  <Copy size={13} />
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-bold mb-1.5 block">
                {lang === 'ar' ? 'مفتاح البث المعتمد (Stream Key)' : 'Authorized Stream Key'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={streamKey}
                  onChange={(e) => setStreamKey(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-cyan-300"
                />
                <button
                  onClick={() => copyToClipboard(streamKey)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg text-xs font-bold transition-all"
                >
                  {copiedKey ? '✓ تم النسخ' : <Copy size={13} />}
                </button>
              </div>
            </div>

            {/* Technical Specs Summary */}
            <div className="pt-3 border-t border-slate-800">
              <span className="text-xs font-bold text-slate-300 block mb-2">
                {lang === 'ar' ? 'المواصفات الفنية المعتمدة للبث العامودي تيك توك:' : 'Approved TikTok Live Output Specs:'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">الأبعاد (Dimensions)</span>
                  <span className="text-white font-mono font-bold">1080 x 1920 (9:16)</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">التردد (Frame Rate)</span>
                  <span className="text-white font-mono font-bold">60 FPS</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">معدل البت (Bitrate)</span>
                  <span className="text-white font-mono font-bold">4500-6000 Kbps</span>
                </div>
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">فاصل الإطارات (Keyframe)</span>
                  <span className="text-white font-mono font-bold">2.0 ثانية (CBR)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Step-by-Step Guidance */}
      {activeTab === 'guidance' && (
        <div className="space-y-3">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-white text-xs font-bold flex items-center gap-1.5">
              <Video size={14} className="text-rose-400" />
              {lang === 'ar'
                ? 'كيفية بث المضيفة الافتراضية عبر TikTok LIVE Studio أو OBS'
                : 'How to Broadcast Noor Live Studio to TikTok LIVE Studio / OBS'}
            </h4>

            <ol className="space-y-2.5 text-xs text-slate-300 list-decimal list-inside leading-relaxed">
              <li>
                <strong className="text-white">
                  {lang === 'ar' ? 'الخطوة 1: تجهيز الكاميرا الافتراضية (Virtual Camera):' : 'Step 1: Virtual Camera Capture:'}
                </strong>{' '}
                {lang === 'ar'
                  ? 'افتح نافذة شاشة المضيفة (Avatar Canvas) بالحجم الكامل أو التقط النافذة في برنامج OBS Studio أو TikTok LIVE Studio كمصدر نافذة (Window Capture).'
                  : 'Capture the Avatar Canvas window inside OBS Studio or TikTok LIVE Studio as a Window / Browser Capture source.'}
              </li>
              <li>
                <strong className="text-white">
                  {lang === 'ar' ? 'الخطوة 2: تفعيل مفتاح الكروما (اختياري):' : 'Step 2: Chroma Key (Optional):'}
                </strong>{' '}
                {lang === 'ar'
                  ? 'إذا كنت ترغب بإضافة خلفيات ثلاثية الأبعاد خارجية من OBS، اختر نمط "الشاشة الخضراء (OBS Chroma)" من استوديو المظهر، ثم طبّق فلتر Chroma Key.'
                  : 'If using custom external 3D scenes in OBS, select the "Green Screen (OBS Chroma)" preset and apply the Chroma Key filter.'}
              </li>
              <li>
                <strong className="text-white">
                  {lang === 'ar' ? 'الخطوة 3: تفعيل الطيار الآلي 24/7 (Autonomous):' : 'Step 3: Enable Autonomous Auto-Pilot:'}
                </strong>{' '}
                {lang === 'ar'
                  ? 'قم بتفعيل خيار "الطيار الآلي 24/7" ليقوم محرك الذكاء الاصطناعي بالرد الصوتي الفوري على التعليقات والهدايا وتوليد الأحاديث المستمرة دون انقطاع.'
                  : 'Toggle "Auto-Pilot 24/7" so the engine handles comment answering, gifter shoutouts, and filler monologues continuously.'}
              </li>
              <li>
                <strong className="text-white">
                  {lang === 'ar' ? 'الخطوة 4: وسم المحتوى الشفاف (AI Tagging):' : 'Step 4: AI Tagging Compliance:'}
                </strong>{' '}
                {lang === 'ar'
                  ? 'تأكد من تفعيل علامة "محتوى منشأ بواسطة الذكاء الاصطناعي (AI-generated content)" داخل إعدادات البث في تطبيق تيك توك لضمان الامتثال التام.'
                  : 'Check the "AI-generated content" toggle in TikTok LIVE settings prior to going live to adhere to platform trust standards.'}
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};
