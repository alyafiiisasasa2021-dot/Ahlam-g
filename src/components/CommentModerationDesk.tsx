import React, { useState } from 'react';
import { CommentItem, EmotionType } from '../types';
import {
  MessageSquare,
  Gift,
  CheckCircle2,
  XCircle,
  Play,
  Pin,
  ShieldAlert,
  Edit3,
  Send,
  Plus,
  Sparkles,
  Search,
  Filter,
} from 'lucide-react';
import { QUICK_SHOUTOUTS } from '../data/personas';

interface CommentModerationDeskProps {
  comments: CommentItem[];
  activeCommentId: string | null;
  isAutonomous: boolean;
  onApproveAndSpeak: (comment: CommentItem) => void;
  onSkipComment: (id: string) => void;
  onFlagComment: (id: string, reason: string) => void;
  onPinComment: (comment: CommentItem) => void;
  onUpdateReplyText: (id: string, newReply: string) => void;
  onInjectTestComment: (username: string, text: string, isGifter: boolean, giftName?: string) => void;
  onSpeakShoutout: (text: string) => void;
  lang?: 'ar' | 'en';
}

export const CommentModerationDesk: React.FC<CommentModerationDeskProps> = ({
  comments,
  activeCommentId,
  isAutonomous,
  onApproveAndSpeak,
  onSkipComment,
  onFlagComment,
  onPinComment,
  onUpdateReplyText,
  onInjectTestComment,
  onSpeakShoutout,
  lang = 'ar',
}) => {
  const [filter, setFilter] = useState<'all' | 'queued' | 'answered' | 'gifter' | 'flagged'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Simulator injection states
  const [simUsername, setSimUsername] = useState('سلطان_الرياض');
  const [simText, setSimText] = useState('ما هو رأيك في مستقبل الذكاء الاصطناعي في السعودية؟');
  const [simIsGift, setSimIsGift] = useState(false);
  const [simGiftType, setSimGiftType] = useState('مجرة تيك توك 🌌 (Galaxy)');

  const filteredComments = comments.filter((c) => {
    if (filter === 'queued') return c.status === 'queued';
    if (filter === 'answered') return c.status === 'answered' || c.status === 'speaking';
    if (filter === 'gifter') return c.isGifter;
    if (filter === 'flagged') return c.status === 'flagged';
    return true;
  }).filter((c) => {
    if (!searchTerm) return true;
    return (
      c.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.aiResponseArabic && c.aiResponseArabic.includes(searchTerm))
    );
  });

  const handleStartEdit = (comment: CommentItem) => {
    setEditingId(comment.id);
    setEditText(comment.aiResponseArabic || '');
  };

  const handleSaveEdit = (id: string) => {
    onUpdateReplyText(id, editText);
    setEditingId(null);
  };

  const handleInject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simUsername.trim()) return;
    onInjectTestComment(
      simUsername.trim(),
      simText.trim(),
      simIsGift,
      simIsGift ? simGiftType : undefined
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-full overflow-hidden shadow-xl">
      {/* Header & Controls */}
      <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-950/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400">
              <MessageSquare size={16} />
            </div>
            <div>
              <h2 className="text-white font-bold text-sm">
                {lang === 'ar' ? 'غرفة مراقبة التعليقات والردود الذكية' : 'Live Comments & AI Response Queue'}
              </h2>
              <p className="text-slate-400 text-[11px]">
                {lang === 'ar'
                  ? 'معالجة فورية باللغة العربية الفصحى المعاصرة مع دعم الهدايا والتصفية التلقائية'
                  : 'Real-time Arabic NLP response processing, Gifter priority, and safety filtering'}
              </p>
            </div>
          </div>

          {/* Quick shoutout buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] text-slate-400 font-semibold">
              {lang === 'ar' ? 'هتاف فوري:' : 'Quick CTA:'}
            </span>
            {QUICK_SHOUTOUTS.slice(0, 2).map((shout, idx) => (
              <button
                key={idx}
                onClick={() => onSpeakShoutout(shout)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] px-2.5 py-1 rounded-lg border border-slate-700 transition-all truncate max-w-[170px]"
                title={shout}
              >
                {shout}
              </button>
            ))}
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filter === 'all' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang === 'ar' ? 'الكل' : 'All'} ({comments.length})
            </button>
            <button
              onClick={() => setFilter('queued')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filter === 'queued' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang === 'ar' ? 'بانتظار الرد' : 'Pending'} (
              {comments.filter((c) => c.status === 'queued').length})
            </button>
            <button
              onClick={() => setFilter('gifter')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filter === 'gifter' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang === 'ar' ? 'الهدايا 🎁' : 'Gifters 🎁'} (
              {comments.filter((c) => c.isGifter).length})
            </button>
            <button
              onClick={() => setFilter('answered')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filter === 'answered' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang === 'ar' ? 'تم الرد' : 'Spoken'} (
              {comments.filter((c) => c.status === 'answered' || c.status === 'speaking').length})
            </button>
            <button
              onClick={() => setFilter('flagged')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filter === 'flagged' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang === 'ar' ? 'المحظور' : 'Flagged'} (
              {comments.filter((c) => c.status === 'flagged').length})
            </button>
          </div>

          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={lang === 'ar' ? 'بحث في التعليقات أو الردود...' : 'Search comments...'}
              className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1 text-xs text-white placeholder-slate-500 w-44 focus:w-56 transition-all focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>
      </div>

      {/* Main Comment List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[300px] max-h-[500px]">
        {filteredComments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center text-slate-500 space-y-2">
            <MessageSquare size={32} className="opacity-40" />
            <p className="text-xs">
              {lang === 'ar' ? 'لا توجد تعليقات في هذا القسم حالياً' : 'No comments found in this view'}
            </p>
          </div>
        ) : (
          filteredComments.map((comment) => {
            const isActive = activeCommentId === comment.id;
            const isEditing = editingId === comment.id;

            return (
              <div
                key={comment.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  isActive
                    ? 'bg-cyan-950/40 border-cyan-500/60 shadow-lg shadow-cyan-950/50'
                    : comment.status === 'flagged'
                    ? 'bg-rose-950/20 border-rose-900/40 opacity-75'
                    : comment.isGifter
                    ? 'bg-amber-950/20 border-amber-600/30'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Top Row: User + Badges + Time */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-[10px] text-white font-bold">
                      {comment.username.slice(0, 1)}
                    </div>
                    <span className="text-white text-xs font-semibold">{comment.username}</span>

                    {comment.isGifter && (
                      <span className="flex items-center gap-1 text-[10px] bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                        <Gift size={11} />
                        <span>{comment.giftName || 'Gifter'}</span>
                      </span>
                    )}

                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-mono uppercase ${
                        comment.status === 'speaking'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse'
                          : comment.status === 'answered'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : comment.status === 'flagged'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {comment.status}
                    </span>
                  </div>

                  <span className="text-slate-500 text-[10px] font-mono">{comment.timestamp}</span>
                </div>

                {/* Comment Text */}
                <div className="pl-8 mb-2">
                  <p className="text-slate-200 text-xs leading-relaxed" dir="auto">
                    {comment.text}
                  </p>
                  {comment.flaggedReason && (
                    <div className="flex items-center gap-1 text-rose-400 text-[10px] mt-1">
                      <ShieldAlert size={11} />
                      <span>{comment.flaggedReason}</span>
                    </div>
                  )}
                </div>

                {/* AI Formulated Modern Standard Arabic Response */}
                {comment.aiResponseArabic && (
                  <div className="pl-8 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center justify-between mb-1 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 font-semibold text-cyan-400">
                        <Sparkles size={11} />
                        {lang === 'ar' ? 'الرد المقترح باللغة العربية الفصحى:' : 'AI Arabic Response:'}
                      </span>
                      <button
                        onClick={() => (isEditing ? handleSaveEdit(comment.id) : handleStartEdit(comment))}
                        className="text-slate-400 hover:text-white flex items-center gap-1 text-[10px]"
                      >
                        <Edit3 size={11} />
                        <span>{isEditing ? (lang === 'ar' ? 'حفظ' : 'Save') : (lang === 'ar' ? 'تعديل' : 'Edit')}</span>
                      </button>
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          dir="rtl"
                          className="flex-1 bg-slate-900 border border-cyan-500/50 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveEdit(comment.id)}
                          className="bg-cyan-600 text-white text-xs px-2.5 py-1 rounded-lg"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <p className="text-cyan-200 text-xs font-medium leading-relaxed bg-slate-900/60 p-2 rounded-lg border border-cyan-900/30 text-right" dir="rtl">
                        "{comment.aiResponseArabic}"
                      </p>
                    )}
                  </div>
                )}

                {/* Action Bar */}
                <div className="flex items-center justify-end gap-1.5 mt-2.5 pt-2 border-t border-slate-800/60">
                  <button
                    onClick={() => onPinComment(comment)}
                    className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-200 px-2 py-1 rounded hover:bg-slate-800 transition-all"
                    title={lang === 'ar' ? 'تثبيت السؤال على شاشة البث' : 'Pin question on screen'}
                  >
                    <Pin size={11} />
                    <span>{lang === 'ar' ? 'تثبيت' : 'Pin'}</span>
                  </button>

                  {comment.status !== 'flagged' && (
                    <button
                      onClick={() => onFlagComment(comment.id, 'حظر يدوي من المشغل')}
                      className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-rose-400 px-2 py-1 rounded hover:bg-rose-950/40 transition-all"
                      title={lang === 'ar' ? 'حظر / تجاهل' : 'Flag / Mute'}
                    >
                      <XCircle size={11} />
                      <span>{lang === 'ar' ? 'حظر' : 'Mute'}</span>
                    </button>
                  )}

                  <button
                    onClick={() => onApproveAndSpeak(comment)}
                    className="flex items-center gap-1 text-[11px] bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-3 py-1 rounded-lg shadow-sm transition-all active:scale-95 ml-1"
                  >
                    <Play size={11} fill="white" />
                    <span>{lang === 'ar' ? 'اعتماد ونطق فوري' : 'Speak Now'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Manual Injector / Simulation Sandbox (Bottom Drawer) */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/70">
        <form onSubmit={handleInject} className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              <Plus size={12} className="text-cyan-400" />
              {lang === 'ar' ? 'محاكي تعليقات وتبرعات تيك توك لايف' : 'TikTok Live Event Injector (Simulator)'}
            </span>
            <label className="flex items-center gap-1.5 text-[11px] text-amber-300 cursor-pointer">
              <input
                type="checkbox"
                checked={simIsGift}
                onChange={(e) => setSimIsGift(e.target.checked)}
                className="rounded accent-amber-500"
              />
              <span>{lang === 'ar' ? 'إرسال كهدية (Gift)' : 'Simulate Gift'}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <input
              type="text"
              value={simUsername}
              onChange={(e) => setSimUsername(e.target.value)}
              placeholder={lang === 'ar' ? 'اسم المتابع' : 'Username'}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500"
            />

            {simIsGift ? (
              <select
                value={simGiftType}
                onChange={(e) => setSimGiftType(e.target.value)}
                className="bg-slate-900 border border-amber-600/40 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-semibold"
              >
                <option value="مجرة تيك توك 🌌 (TikTok Galaxy)">مجرة تيك توك 🌌 (TikTok Galaxy)</option>
                <option value="وردة حمراء 🌹 x100 (100 Roses)">وردة حمراء 🌹 x100 (100 Roses)</option>
                <option value="تاج الذهب 👑 (Golden Crown)">تاج الذهب 👑 (Golden Crown)</option>
                <option value="عطر فاخر 🌸 (Luxury Perfume)">عطر فاخر 🌸 (Luxury Perfume)</option>
                <option value="كون تيك توك 🪐 (TikTok Universe)">كون تيك توك 🪐 (TikTok Universe)</option>
              </select>
            ) : (
              <input
                type="text"
                value={simText}
                onChange={(e) => setSimText(e.target.value)}
                placeholder={lang === 'ar' ? 'نص التعليق / السؤال' : 'Comment / Question'}
                className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 md:col-span-1"
                dir="auto"
              />
            )}

            <button
              type="submit"
              className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <Send size={12} />
              <span>{lang === 'ar' ? 'إرسال إلى البث' : 'Push to Stream'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
