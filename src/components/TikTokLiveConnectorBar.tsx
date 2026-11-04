import React, { useState } from 'react';
import { StreamSessionState } from '../types';
import {
  Radio,
  Wifi,
  WifiOff,
  User,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  Eye,
  CheckCircle2,
} from 'lucide-react';

interface TikTokLiveConnectorBarProps {
  session: StreamSessionState;
  onConnectTikTok: (username: string, sessionId?: string) => Promise<void>;
  onDisconnectTikTok: () => Promise<void>;
  isConnecting: boolean;
  lang?: 'ar' | 'en';
}

export const TikTokLiveConnectorBar: React.FC<TikTokLiveConnectorBarProps> = ({
  session,
  onConnectTikTok,
  onDisconnectTikTok,
  isConnecting,
  lang = 'ar',
}) => {
  const [inputUsername, setInputUsername] = useState(session.tiktokUsername || 'Pharmacist.ss');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sessionId, setSessionId] = useState('');

  const currentLinkedUser = session.tiktokUsername || 'Pharmacist.ss';

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUsername.trim()) return;
    await onConnectTikTok(inputUsername.trim(), sessionId.trim() || undefined);
  };

  const handleQuickConnectPharmacist = async () => {
    setInputUsername('Pharmacist.ss');
    await onConnectTikTok('Pharmacist.ss', sessionId.trim() || undefined);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-xl space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left / Status */}
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              session.tiktokConnected
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                : isConnecting
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
            }`}
          >
            {session.tiktokConnected ? (
              <Radio size={18} className="animate-pulse" />
            ) : isConnecting ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <WifiOff size={18} />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-white font-bold text-xs">
                {lang === 'ar' ? 'الاتصال المباشر مع تيك توك لايف' : 'Real TikTok LIVE Connector'}
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                  session.tiktokConnected
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                    : isConnecting
                    ? 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                {session.tiktokConnected
                  ? 'LIVE WEBSOCKET CONNECTED'
                  : isConnecting
                  ? 'CONNECTING...'
                  : `STANDBY @${currentLinkedUser}`}
              </span>

              {/* Linked Account Badge */}
              <a
                href={`https://www.tiktok.com/@${currentLinkedUser}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-white border border-rose-500/30 rounded-full px-2 py-0.5 text-[10px] font-mono font-bold transition-all"
                title="فتح الحساب على تيك توك"
              >
                <User size={10} />
                <span>@{currentLinkedUser}</span>
                <ExternalLink size={9} />
              </a>
            </div>

            <p className="text-slate-400 text-[11px] mt-0.5 line-clamp-1">
              {session.tiktokConnected
                ? `${lang === 'ar' ? 'متصل بالبث المباشر للحساب' : 'Connected to live room of'} @${
                    session.tiktokUsername
                  } (Room: ${session.tiktokRoomId || 'active'})`
                : session.tiktokStatusMessage ||
                  (lang === 'ar'
                    ? `الحساب @${currentLinkedUser} مربوط بنجاح. يفحص النظام البث كل 60 ثانية تلقائياً.`
                    : `Linked to @${currentLinkedUser}. System polls live status every 60s.`)}
            </p>
          </div>
        </div>

        {/* Right / Input Form */}
        <div className="flex items-center gap-2 flex-wrap">
          {!session.tiktokConnected ? (
            <form onSubmit={handleConnect} className="flex items-center gap-2">
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono font-bold">
                  @
                </span>
                <input
                  type="text"
                  value={inputUsername}
                  onChange={(e) => setInputUsername(e.target.value)}
                  placeholder="username (e.g. Pharmacist.ss)"
                  className="bg-slate-950 border border-slate-800 rounded-xl pl-7 pr-3 py-1.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 w-44 sm:w-52"
                />
              </div>

              <button
                type="submit"
                disabled={isConnecting || !inputUsername.trim()}
                className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 disabled:opacity-50 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                {isConnecting ? (
                  <>
                    <RefreshCw size={12} className="animate-spin" />
                    <span>{lang === 'ar' ? 'جارِ الربط...' : 'Connecting...'}</span>
                  </>
                ) : (
                  <>
                    <Wifi size={12} />
                    <span>{lang === 'ar' ? 'اتصال باللايف' : 'Connect'}</span>
                  </>
                )}
              </button>

              {inputUsername !== 'Pharmacist.ss' && (
                <button
                  type="button"
                  onClick={handleQuickConnectPharmacist}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] px-2.5 py-1.5 rounded-xl border border-slate-700 transition-all font-mono"
                  title="استعادة حساب Pharmacist.ss"
                >
                  @Pharmacist.ss
                </button>
              )}
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 text-xs font-mono text-emerald-400">
                <CheckCircle2 size={12} />
                <span>@{session.tiktokUsername}</span>
              </div>

              <button
                onClick={onDisconnectTikTok}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs px-3 py-1.5 rounded-xl border border-slate-700 transition-all active:scale-95 cursor-pointer"
              >
                {lang === 'ar' ? 'قطع الاتصال' : 'Disconnect'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-[10px] text-slate-400 hover:text-slate-200 underline"
          >
            {showAdvanced ? (lang === 'ar' ? 'إخفاء' : 'Hide') : lang === 'ar' ? 'خيارات' : 'Options'}
          </button>
        </div>
      </div>

      {/* Advanced SessionId drawer */}
      {showAdvanced && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center gap-3 text-xs">
          <span className="text-slate-400 text-[11px]">
            {lang === 'ar' ? 'رمز الجلسة (Session ID اختياري):' : 'Session ID (Optional):'}
          </span>
          <input
            type="password"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            placeholder="TikTok SessionId cookie (for high-volume streams)"
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white placeholder-slate-600 font-mono"
          />
        </div>
      )}
    </div>
  );
};
