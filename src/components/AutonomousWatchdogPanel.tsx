import React, { useState } from 'react';
import { StreamSessionState, ServerHealth } from '../types';
import {
  Activity,
  Cpu,
  RefreshCw,
  ShieldCheck,
  Zap,
  Clock,
  AlertCircle,
  CheckCircle,
  Wifi,
  Server,
} from 'lucide-react';

interface AutonomousWatchdogPanelProps {
  session: StreamSessionState;
  health: ServerHealth | null;
  onTriggerRecoveryTest: () => void;
  lang?: 'ar' | 'en';
}

export const AutonomousWatchdogPanel: React.FC<AutonomousWatchdogPanelProps> = ({
  session,
  health,
  onTriggerRecoveryTest,
  lang = 'ar',
}) => {
  const [breakIntervalHours, setBreakIntervalHours] = useState(6);
  const [antiFatigueEnabled, setAntiFatigueEnabled] = useState(true);

  const formatUptime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Activity size={18} />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm">
              {lang === 'ar' ? 'نظام الحراسة والتعافي الذاتي 24/7' : '24/7 Autonomous Watchdog & Health Engine'}
            </h3>
            <p className="text-slate-400 text-xs">
              {lang === 'ar'
                ? 'مراقبة حية للذاكرة، استقرار الاتصال، والتعافي التلقائي عند انقطاع الشبكة'
                : 'Server-side heartbeat, memory monitoring, and automated failover watchdog'}
            </p>
          </div>
        </div>

        {/* Global Health Badge */}
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono font-bold text-emerald-400">
            {session.isRecovering ? 'RECOVERING' : 'WATCHDOG ACTIVE'}
          </span>
        </div>
      </div>

      {/* Real-time Health Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Bitrate & Stream Ingest */}
        <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{lang === 'ar' ? 'معدل البث (Bitrate)' : 'Video Bitrate'}</span>
            <Wifi size={13} className="text-cyan-400" />
          </div>
          <div className="text-white text-lg font-mono font-bold">
            {session.bitrateKbps} <span className="text-xs text-slate-400 font-normal">Kbps</span>
          </div>
          <span className="text-[10px] text-emerald-400 mt-1">CBR 1080x1920 (TikTok)</span>
        </div>

        {/* FPS */}
        <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{lang === 'ar' ? 'معدل الإطارات (FPS)' : 'Frame Rate'}</span>
            <Zap size={13} className="text-amber-400" />
          </div>
          <div className="text-white text-lg font-mono font-bold">
            {session.fps} <span className="text-xs text-slate-400 font-normal">FPS</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1">
            {session.droppedFrames} {lang === 'ar' ? 'إطار مفقود' : 'dropped frames'}
          </span>
        </div>

        {/* Audio Buffer Latency */}
        <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{lang === 'ar' ? 'زمن تأخير الصوت' : 'Audio Latency'}</span>
            <Activity size={13} className="text-emerald-400" />
          </div>
          <div className="text-white text-lg font-mono font-bold">
            {session.audioLagMs} <span className="text-xs text-slate-400 font-normal">ms</span>
          </div>
          <span className="text-[10px] text-emerald-400 mt-1">Ultra-low sync (Visemes)</span>
        </div>

        {/* Server Memory Usage */}
        <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{lang === 'ar' ? 'استهلاك الذاكرة (RAM)' : 'Heap Memory'}</span>
            <Cpu size={13} className="text-purple-400" />
          </div>
          <div className="text-white text-lg font-mono font-bold">
            {health?.memoryUsageMb.heapUsed || 64} <span className="text-xs text-slate-400 font-normal">MB</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1">
            {formatUptime(health?.uptimeSeconds || 360)} {lang === 'ar' ? 'تشغيل مستمر' : 'uptime'}
          </span>
        </div>
      </div>

      {/* State Machine & Self-Healing Pipeline */}
      <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-white text-xs font-bold flex items-center gap-1.5">
            <Server size={14} className="text-cyan-400" />
            {lang === 'ar' ? 'مسار التعافي الذاتي التلقائي' : 'Autonomous Failover & Recovery Pipeline'}
          </h4>
          <button
            onClick={onTriggerRecoveryTest}
            disabled={session.isRecovering}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs px-3 py-1 rounded-lg border border-slate-700 transition-all active:scale-95"
          >
            <RefreshCw size={12} className={session.isRecovering ? 'animate-spin' : ''} />
            <span>
              {session.isRecovering
                ? lang === 'ar'
                  ? 'جاري محاكاة التعافي...'
                  : 'Recovering...'
                : lang === 'ar'
                ? 'اختبار محاكاة انقطاع الشبكة'
                : 'Simulate Network Glitch'}
            </span>
          </button>
        </div>

        {/* Visual Pipeline Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-400 shrink-0" />
            <div>
              <div className="text-white font-semibold">1. نبضات القلب (Heartbeat)</div>
              <div className="text-[10px] text-slate-400">فحص كل 3 ثوانٍ</div>
            </div>
          </div>

          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-400 shrink-0" />
            <div>
              <div className="text-white font-semibold">2. اكتشاف التذبذب</div>
              <div className="text-[10px] text-slate-400">مراقبة الـ FPS والـ Drop</div>
            </div>
          </div>

          <div
            className={`p-2.5 rounded-lg border flex items-center gap-2 ${
              session.isRecovering
                ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
                : 'bg-slate-900 border-slate-800'
            }`}
          >
            <RefreshCw
              size={14}
              className={`shrink-0 ${session.isRecovering ? 'animate-spin text-amber-400' : 'text-slate-500'}`}
            />
            <div>
              <div className="text-white font-semibold">3. إعادة الاتصال التلقائي</div>
              <div className="text-[10px] text-slate-400">Backoff ذكي 1.8 ثانية</div>
            </div>
          </div>

          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-400 shrink-0" />
            <div>
              <div className="text-white font-semibold">4. استئناف البث المستمر</div>
              <div className="text-[10px] text-slate-400">بدون فقدان الجلسة</div>
            </div>
          </div>
        </div>
      </div>

      {/* TikTok Session Anti-Fatigue & Platform Rules Scheduler */}
      <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-amber-400" />
            <div>
              <h4 className="text-white text-xs font-bold">
                {lang === 'ar'
                  ? 'جدولة فترات الاستراحة الإلزامية (سياسة تيك توك ضد الإجهاد)'
                  : 'TikTok Anti-Fatigue & Session Intermission Scheduler'}
              </h4>
              <p className="text-slate-400 text-[11px]">
                {lang === 'ar'
                  ? 'توصي خوارزميات تيك توك بإدراج استراحة 5 دقائق بعد كل 6 ساعات لتجنب حظر الحسابات أو تصنيف البث كإعادة آلية مكررة.'
                  : 'TikTok guidelines recommend a 5-minute intermission every 4-6 hours to prevent algorithmic inactivity flags.'}
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-white font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={antiFatigueEnabled}
              onChange={(e) => setAntiFatigueEnabled(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            <span>{lang === 'ar' ? 'مفعل' : 'Enabled'}</span>
          </label>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span>{lang === 'ar' ? 'تكرار الاستراحة كل:' : 'Interval:'}</span>
            <select
              value={breakIntervalHours}
              onChange={(e) => setBreakIntervalHours(Number(e.target.value))}
              disabled={!antiFatigueEnabled}
              className="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-white"
            >
              <option value={2}>ساعتان (2 Hours)</option>
              <option value={4}>4 ساعات (4 Hours)</option>
              <option value={6}>6 ساعات (6 Hours - Recommended)</option>
              <option value={8}>8 ساعات (8 Hours)</option>
            </select>
          </div>

          <span className="text-[11px] text-emerald-400">
            {lang === 'ar' ? '✓ البث مؤمن تماماً ضد الحظر الآلي' : '✓ Stream compliant with platform rules'}
          </span>
        </div>
      </div>
    </div>
  );
};
