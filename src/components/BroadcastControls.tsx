import React, { useState } from 'react';
import { StreamSessionState, Persona } from '../types';
import {
  Play,
  Square,
  Pause,
  Bot,
  RefreshCw,
  Mic,
  Volume2,
  Sparkles,
  AlertTriangle,
  Send,
} from 'lucide-react';

interface BroadcastControlsProps {
  session: StreamSessionState;
  persona: Persona;
  isSpeaking: boolean;
  onControlAction: (action: 'start' | 'pause' | 'stop' | 'reconnect') => void;
  onToggleAutonomous: (enabled: boolean) => void;
  onSpeakCustomText: (text: string) => void;
  onTriggerFiller: () => void;
  lang?: 'ar' | 'en';
}

export const BroadcastControls: React.FC<BroadcastControlsProps> = ({
  session,
  persona,
  isSpeaking,
  onControlAction,
  onToggleAutonomous,
  onSpeakCustomText,
  onTriggerFiller,
  lang = 'ar',
}) => {
  const [customText, setCustomText] = useState('');
  const [isInjecting, setIsInjecting] = useState(false);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    onSpeakCustomText(customText.trim());
    setCustomText('');
    setIsInjecting(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
        {/* Main Stream Actions */}
        <div className="flex items-center gap-2">
          {!session.isLive ? (
            <button
              onClick={() => onControlAction('start')}
              className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-rose-900/30 transition-all active:scale-95 text-sm"
            >
              <Play size={16} fill="white" />
              <span>{lang === 'ar' ? 'بدء البث المباشر (Go Live)' : 'Start Livestream (Go Live)'}</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => onControlAction('pause')}
                className={`flex items-center gap-2 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all ${
                  session.isPaused
                    ? 'bg-amber-500 text-black hover:bg-amber-400'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Pause size={16} />
                <span>
                  {session.isPaused
                    ? lang === 'ar'
                      ? 'استئناف البث'
                      : 'Resume Stream'
                    : lang === 'ar'
                    ? 'استراحة مؤقتة'
                    : 'Take Break'}
                </span>
              </button>

              <button
                onClick={() => onControlAction('stop')}
                className="flex items-center gap-2 bg-rose-950/80 hover:bg-rose-900 text-rose-300 font-semibold px-4 py-2.5 rounded-xl text-sm border border-rose-800/40 transition-all"
              >
                <Square size={16} />
                <span>{lang === 'ar' ? 'إنهاء البث' : 'End Stream'}</span>
              </button>
            </>
          )}

          {/* Autonomous 24/7 Mode Switch */}
          <button
            onClick={() => onToggleAutonomous(!session.isAutonomous)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              session.isAutonomous
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot size={15} className={session.isAutonomous ? 'text-emerald-400 animate-spin-slow' : ''} />
            <span>
              {lang === 'ar'
                ? session.isAutonomous
                  ? 'الطيار الآلي 24/7 (نشط)'
                  : 'الطيار الآلي (متوقف)'
                : session.isAutonomous
                ? 'Auto-Pilot 24/7 (Active)'
                : 'Auto-Pilot (Paused)'}
            </span>
          </button>
        </div>

        {/* Filler & Watchdog Tools */}
        <div className="flex items-center gap-2">
          <button
            onClick={onTriggerFiller}
            className="flex items-center gap-1.5 bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700/40 text-indigo-200 text-xs font-semibold px-3 py-2 rounded-xl transition-all"
            title={lang === 'ar' ? 'توليد حديث لملء وقت الفراغ بين التعليقات' : 'Trigger monologue topic filler'}
          >
            <Sparkles size={14} className="text-indigo-400" />
            <span>{lang === 'ar' ? 'حديث فوري (Monologue)' : 'Instant Monologue'}</span>
          </button>

          <button
            onClick={() => onControlAction('reconnect')}
            disabled={session.isRecovering}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-3 py-2 rounded-xl border border-slate-700 transition-all"
            title={lang === 'ar' ? 'إعادة تشغيل الاتصال والتعافي التلقائي' : 'Test reconnect watchdog'}
          >
            <RefreshCw size={14} className={session.isRecovering ? 'animate-spin text-cyan-400' : ''} />
            <span>{session.isRecovering ? (lang === 'ar' ? 'جارِ التعافي...' : 'Recovering...') : (lang === 'ar' ? 'فحص الاتصال' : 'Reconnect')}</span>
          </button>
        </div>
      </div>

      {/* Operator Live Speech Injection Bar */}
      <div className="mt-3 pt-2">
        <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Mic size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'اكتب كلاماً باللغة العربية الفصحى لتنطقه المضيفة فوراً وبحركات شفاه متزامنة...'
                  : 'Type custom Arabic sentence for the host to speak aloud with lip-sync...'
              }
              dir="auto"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
            />
          </div>
          <button
            type="submit"
            disabled={!customText.trim() || isSpeaking}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md active:scale-95"
          >
            <Send size={13} />
            <span>{lang === 'ar' ? 'انطق الآن' : 'Speak Now'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
