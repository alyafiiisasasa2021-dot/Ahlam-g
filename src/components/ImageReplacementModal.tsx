import React, { useState, useRef } from 'react';
import { Persona } from '../types';
import { LipSyncCalibration } from './LipSyncCanvas';
import {
  Image as ImageIcon,
  Upload,
  Link,
  Sparkles,
  Check,
  RotateCcw,
  Sliders,
  Play,
  Layers,
  X,
  Eye,
  Camera,
  Film,
  Monitor,
  Maximize2,
  FileImage,
} from 'lucide-react';

export interface PipOverlayConfig {
  enabled: boolean;
  imageUrl: string;
  title: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  opacity: number;
}

export interface ImageReplacementModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPersona: Persona;
  onUpdatePersona: (updates: Partial<Persona>) => void;
  onTestSpeech?: (sampleText: string) => void;
  lang?: 'ar' | 'en';
  lipCalibration?: Partial<LipSyncCalibration>;
  onUpdateLipCalibration?: (calibration: Partial<LipSyncCalibration>) => void;
  pipOverlay?: PipOverlayConfig;
  onUpdatePipOverlay?: (pip: PipOverlayConfig) => void;
}

export const PRESET_AVATAR_IMAGES = [
  {
    id: 'pharmacist_hijab',
    titleArabic: 'المضيفة الصيدلانية بالحجاب (@Pharmacist.ss)',
    titleEnglish: 'Pharmacist Host with Silk Hijab',
    roleArabic: 'صيدلانية معتمدة ومذيعة إعلامية',
    roleEnglish: 'Certified Pharmacist & Host',
    imageUrl: '/assets/aistudio/IMG-20261102-WA0000_e7a3f05b.jpg',
    posterUrl: '/assets/aistudio/IMG-20261102-WA0000_e7a3f05b.jpg',
    badge: 'معتمد لـ Pharmacist.ss ⭐',
    calib: { posX: 50.0, posY: 44.2, scaleX: 1.05, scaleY: 1.0, lipColor: '#c85e68' },
  },
  {
    id: 'pharmacist_clinical',
    titleArabic: 'الإطلالة الطبية الرسمية (مختبر واستشارات)',
    titleEnglish: 'Clinical Pharmacist Studio Look',
    roleArabic: 'استشارات صيدلانية وعلمية',
    roleEnglish: 'Clinical Health Specialist',
    imageUrl: '/assets/aistudio/IMG-20261102-WA0001_1__65ca2408.jpg',
    posterUrl: '/assets/aistudio/IMG-20261102-WA0001_1__65ca2408.jpg',
    badge: 'إطلالة طبية 🩺',
    calib: { posX: 50.0, posY: 43.5, scaleX: 1.0, scaleY: 1.0, lipColor: '#cf5366' },
  },
  {
    id: 'ahlam_royal',
    titleArabic: 'المضيفة الملكية أحلام (فستان عنابي وتاج)',
    titleEnglish: 'Official Lead Host Ahlam (Velvet & Tiara)',
    roleArabic: 'المضيفة الافتراضية الذكية الرسمية',
    roleEnglish: 'Official Lead Virtual Host',
    imageUrl: '/assets/ahlam_host_poster.jpg',
    posterUrl: '/assets/ahlam_host_poster.jpg',
    videoUrl: '/assets/aistudio/______video__1__1c1754bb.webm',
    badge: 'المعتمدة الرسمية ⭐',
    calib: { posX: 49.6, posY: 42.6, scaleX: 1.0, scaleY: 1.0, lipColor: '#cf5366' },
  },
  {
    id: 'layla_lifestyle',
    titleArabic: 'إطلالة ليلى العصرية وأسلوب الحياة',
    titleEnglish: 'Layla Lifestyle & Culture',
    roleArabic: 'أمسيات حوارية وتفاعل عفوي',
    roleEnglish: 'Warm Lifestyle Host',
    imageUrl: '/assets/host_portrait.jpg',
    posterUrl: '/assets/host_portrait.jpg',
    badge: 'إطلالة دافئة 🌿',
    calib: { posX: 50.2, posY: 44.8, scaleX: 1.02, scaleY: 0.95, lipColor: '#d45a70' },
  },
];

export const PRESET_PIP_SLIDES = [
  {
    id: 'slide_vitamins',
    titleArabic: 'دليل الفيتامينات والمكملات الغذائية اليومية',
    titleEnglish: 'Daily Vitamins & Supplements Guide',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'slide_skincare',
    titleArabic: 'نصائح العناية بالبشرة والترطيب الصيدلاني',
    titleEnglish: 'Clinical Skincare & Hydration Routine',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'slide_tiktok_gift',
    titleArabic: 'لوحة مكافآت وتكبيس المتابعين المميزين',
    titleEnglish: 'Top Gifters & Tap Milestone Showcase',
    imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80',
  },
];

export const ImageReplacementModal: React.FC<ImageReplacementModalProps> = ({
  isOpen,
  onClose,
  currentPersona,
  onUpdatePersona,
  onTestSpeech,
  lang = 'ar',
  lipCalibration = {},
  onUpdateLipCalibration,
  pipOverlay = {
    enabled: false,
    imageUrl: '',
    title: '',
    position: 'top-left',
    opacity: 0.95,
  },
  onUpdatePipOverlay,
}) => {
  const [activeTab, setActiveTab] = useState<'avatar_photo' | 'pip_overlay' | 'mouth_adjust'>('avatar_photo');
  const [customImageUrl, setCustomImageUrl] = useState<string>('');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [useLiveVideo, setUseLiveVideo] = useState<boolean>(Boolean(currentPersona.videoUrl));
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pipFileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  // Handle local image file upload for avatar
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadStatus(lang === 'ar' ? 'يرجى اختيار ملف صورة صالح (PNG, JPEG, WEBP)' : 'Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        onUpdatePersona({
          imageUrl: dataUrl,
          posterUrl: dataUrl,
          videoUrl: undefined, // Switch to photo mode
        });
        setUseLiveVideo(false);
        setUploadStatus(lang === 'ar' ? 'تم استبدال صورة المضيفة بنجاح!' : 'Avatar photo replaced successfully!');
        setTimeout(() => setUploadStatus(null), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle local image upload for PIP slide overlay
  const handlePipUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdatePipOverlay) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        onUpdatePipOverlay({
          ...pipOverlay,
          enabled: true,
          imageUrl: dataUrl,
          title: file.name.replace(/\.[^/.]+$/, ''),
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCustomUrl = () => {
    if (!customImageUrl.trim()) return;
    onUpdatePersona({
      imageUrl: customImageUrl.trim(),
      posterUrl: customImageUrl.trim(),
      videoUrl: undefined,
    });
    setUseLiveVideo(false);
    setUploadStatus(lang === 'ar' ? 'تم تطبيق الرابط كصورة للمضيفة!' : 'Image URL applied!');
    setTimeout(() => setUploadStatus(null), 3000);
  };

  const handleSelectPresetAvatar = (preset: typeof PRESET_AVATAR_IMAGES[0]) => {
    onUpdatePersona({
      imageUrl: preset.imageUrl,
      posterUrl: preset.posterUrl,
      videoUrl: preset.videoUrl,
    });
    setUseLiveVideo(Boolean(preset.videoUrl));
    if (onUpdateLipCalibration && preset.calib) {
      onUpdateLipCalibration(preset.calib);
    }
  };

  const toggleVideoPhoto = () => {
    const nextVideoState = !useLiveVideo;
    setUseLiveVideo(nextVideoState);
    if (nextVideoState) {
      // Re-enable official video if available
      onUpdatePersona({
        videoUrl: '/assets/aistudio/______video__1__1c1754bb.webm',
      });
    } else {
      // Photo mode
      onUpdatePersona({
        videoUrl: undefined,
        imageUrl: currentPersona.imageUrl || currentPersona.posterUrl || '/assets/aistudio/IMG-20261102-WA0000_e7a3f05b.jpg',
      });
    }
  };

  const activePhotoSrc = currentPersona.imageUrl || currentPersona.posterUrl || '/assets/ahlam_host_poster.jpg';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div
        className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-amber-500/20 border border-rose-400/30 flex items-center justify-center text-rose-400">
              <Camera size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-white font-extrabold text-base">
                  {lang === 'ar' ? 'وضع استبدال وتخصيص الصورة' : 'Image Replacement & Canvas Studio'}
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40">
                  {useLiveVideo ? (lang === 'ar' ? 'فيديو نشط' : 'Video Mode') : (lang === 'ar' ? 'صورة ناطقة نشطة' : 'Talking Photo')}
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">
                {lang === 'ar'
                  ? 'استبدل صورة الشخصية الافتراضية بصورة مخصصة من جهازك، أو اختر صورة صيدلانية معتمدة، مع مزامنة كاملة لحركة الشفاه.'
                  : 'Replace the virtual host avatar with custom local photos, curated looks, or add presentation slides.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 bg-slate-950/50 border-b border-slate-800 flex gap-2">
          <button
            onClick={() => setActiveTab('avatar_photo')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'avatar_photo'
                ? 'border-rose-400 text-rose-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileImage size={14} />
            <span>{lang === 'ar' ? 'استبدال صورة المضيفة (Avatar Photo)' : 'Replace Avatar Photo'}</span>
          </button>

          <button
            onClick={() => setActiveTab('pip_overlay')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'pip_overlay'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers size={14} />
            <span>{lang === 'ar' ? 'صورة الشرح المصاحب (PIP Slide)' : 'Presentation Slide (PIP)'}</span>
          </button>

          <button
            onClick={() => setActiveTab('mouth_adjust')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'mouth_adjust'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders size={14} />
            <span>{lang === 'ar' ? 'محاذاة الشفاه للصورة (Lip Alignment)' : 'Lip-Sync Alignment'}</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: AVATAR PHOTO REPLACEMENT */}
          {activeTab === 'avatar_photo' && (
            <div className="space-y-5">
              {/* Quick Mode Toggle: Live Video vs Photographic Avatar */}
              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    {useLiveVideo ? <Film size={16} /> : <ImageIcon size={16} />}
                  </div>
                  <div>
                    <span className="text-white font-bold text-xs block">
                      {lang === 'ar' ? 'وضع العرض في البث:' : 'Stream Rendering Mode:'}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      {useLiveVideo
                        ? (lang === 'ar' ? 'فيديو واقعي مستمر مع شفتين متفاعلتين' : 'Looping HD Video Rig')
                        : (lang === 'ar' ? 'صورة ثابتة ناطقة مع شفتين وحركات طرف وتفاعل' : 'Photographic Talking Avatar')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleVideoPhoto}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    useLiveVideo
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400 shadow-md'
                      : 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-md'
                  }`}
                >
                  {useLiveVideo ? (
                    <>
                      <ImageIcon size={13} />
                      <span>{lang === 'ar' ? 'التحويل إلى وضع الصورة الناطقة 📸' : 'Switch to Talking Photo'}</span>
                    </>
                  ) : (
                    <>
                      <Film size={13} />
                      <span>{lang === 'ar' ? 'التحويل إلى وضع الفيديو 🎥' : 'Switch to Video Mode'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Status Message */}
              {uploadStatus && (
                <div className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-2 rounded-xl flex items-center gap-2 animate-bounce">
                  <Check size={14} className="stroke-[3]" />
                  <span>{uploadStatus}</span>
                </div>
              )}

              {/* 1. Upload from local device (Desktop / Phone) */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Upload size={16} className="text-rose-400" />
                    <h4 className="text-white font-bold text-xs">
                      {lang === 'ar' ? 'رفع صورة جديدة من جهازك (كمبيوتر / هاتف)' : 'Upload Photo from Your Device'}
                    </h4>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">PNG, JPG, WEBP</span>
                </div>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-700 hover:border-rose-400/80 bg-slate-900/60 hover:bg-slate-900/90 rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
                >
                  <div className="w-12 h-12 rounded-full bg-rose-500/10 group-hover:bg-rose-500/20 text-rose-400 flex items-center justify-center transition-colors">
                    <Upload size={20} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {lang === 'ar' ? 'اضغط لاختيار صورة أو اسحبها وأفلتها هنا' : 'Click to browse or drag & drop image'}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5 block">
                      {lang === 'ar' ? 'سيتم تفعيل الصورة فوراً وتطبيق محاذاة الشفاه التلقائية عليها' : 'Instantly replaces the avatar face and applies lip sync'}
                    </span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* 2. Curated Built-in Avatar Gallery */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-amber-400" />
                    <h4 className="text-white font-bold text-xs">
                      {lang === 'ar' ? 'معرض الإطلالات المعتمدة الجاهزة' : 'Curated Verified Host Gallery'}
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {lang === 'ar' ? 'جاهزة ومضبوطة مسبقاً' : 'Pre-calibrated'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRESET_AVATAR_IMAGES.map((preset) => {
                    const isSelected =
                      currentPersona.imageUrl === preset.imageUrl ||
                      (preset.videoUrl && currentPersona.videoUrl === preset.videoUrl);

                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleSelectPresetAvatar(preset)}
                        className={`p-3 rounded-xl border text-right cursor-pointer transition-all flex gap-3 items-center relative overflow-hidden ${
                          isSelected
                            ? 'bg-rose-950/40 border-rose-400 ring-1 ring-rose-400/50 shadow-lg'
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                        }`}
                      >
                        {/* Thumbnail */}
                        <div className="w-16 h-20 rounded-lg overflow-hidden bg-black shrink-0 relative border border-white/10">
                          <img
                            src={preset.posterUrl}
                            alt={preset.titleArabic}
                            className="w-full h-full object-cover object-top"
                          />
                          {preset.videoUrl && (
                            <span className="absolute bottom-1 right-1 text-[8px] bg-black/80 text-cyan-300 font-bold px-1 rounded">
                              HD Video
                            </span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] font-bold text-amber-300 bg-amber-950/60 px-1.5 py-0.2 rounded border border-amber-800/40 truncate">
                              {preset.badge}
                            </span>
                            {isSelected && (
                              <span className="w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center text-[9px] shrink-0">
                                <Check size={10} strokeWidth={3} />
                              </span>
                            )}
                          </div>
                          <h5 className="text-white font-bold text-xs truncate">
                            {lang === 'ar' ? preset.titleArabic : preset.titleEnglish}
                          </h5>
                          <p className="text-slate-400 text-[10px] mt-0.5 truncate">
                            {lang === 'ar' ? preset.roleArabic : preset.roleEnglish}
                          </p>
                          <span className="text-[10px] text-cyan-400 font-mono mt-1.5 inline-block">
                            {isSelected ? '✓ ' + (lang === 'ar' ? 'مفعلة حالياً' : 'Active') : (lang === 'ar' ? 'انقر للتطبيق' : 'Tap to select')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Direct Image URL Input */}
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2">
                  <Link size={14} className="text-cyan-400" />
                  <label className="text-white font-bold text-xs">
                    {lang === 'ar' ? 'أو استخدم رابط صورة مباشر (URL):' : 'Or paste a direct image URL:'}
                  </label>
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={customImageUrl}
                    onChange={(e) => setCustomImageUrl(e.target.value)}
                    placeholder="https://example.com/pharmacist_photo.jpg"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustomUrl}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition-all shadow-md active:scale-95 whitespace-nowrap cursor-pointer"
                  >
                    {lang === 'ar' ? 'تطبيق الصورة' : 'Apply URL'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PIP PRESENTATION SLIDE OVERLAY */}
          {activeTab === 'pip_overlay' && (
            <div className="space-y-4">
              <div className="bg-cyan-950/30 border border-cyan-500/30 p-3.5 rounded-xl flex items-start gap-3">
                <Monitor size={18} className="text-cyan-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h4 className="text-cyan-300 font-bold">
                    {lang === 'ar' ? 'خاصية عرض الشرائح التوضيحية المصاحبة (PIP Overlay)' : 'Picture-in-Picture Stage Slide'}
                  </h4>
                  <p className="text-slate-300 text-[11px] mt-0.5">
                    {lang === 'ar'
                      ? 'تمكنك من عرض صورة منتج صيدلاني أو نصيحة طبية أو إعلان عروض في زاوية الشاشة أثناء حديث المضيفة المباشر.'
                      : 'Display a product photo, health advice card, or flyer in any corner of the live stream alongside the host.'}
                  </p>
                </div>
              </div>

              {/* Master PIP Toggle */}
              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-white font-bold text-xs block">
                    {lang === 'ar' ? 'تفعيل صورة العرض المصاحب في البث:' : 'Enable Picture-in-Picture Slide:'}
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    {pipOverlay.enabled
                      ? (lang === 'ar' ? 'تظهر الصورة حالياً على الشاشة' : 'Slide is currently visible on stream')
                      : (lang === 'ar' ? 'الصورة مخفية' : 'Slide is currently hidden')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onUpdatePipOverlay &&
                    onUpdatePipOverlay({
                      ...pipOverlay,
                      enabled: !pipOverlay.enabled,
                      imageUrl: pipOverlay.imageUrl || PRESET_PIP_SLIDES[0].imageUrl,
                      title: pipOverlay.title || PRESET_PIP_SLIDES[0].titleArabic,
                    })
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    pipOverlay.enabled
                      ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/30'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {pipOverlay.enabled ? '✓ مفعّلة' : 'غير مفعّلة (انقر للتفعيل)'}
                </button>
              </div>

              {/* Position Selector */}
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-white block">
                  {lang === 'ar' ? 'موضع الصورة المصاحبة على الشاشة:' : 'Slide Corner Position:'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'top-left', labelAr: 'أعلى اليسار', labelEn: 'Top Left' },
                    { id: 'top-right', labelAr: 'أعلى اليمين', labelEn: 'Top Right' },
                    { id: 'bottom-left', labelAr: 'أسفل اليسار', labelEn: 'Bottom Left' },
                    { id: 'bottom-right', labelAr: 'أسفل اليمين', labelEn: 'Bottom Right' },
                  ].map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() =>
                        onUpdatePipOverlay &&
                        onUpdatePipOverlay({
                          ...pipOverlay,
                          position: pos.id as any,
                        })
                      }
                      className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        pipOverlay.position === pos.id
                          ? 'bg-cyan-950 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/40'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {lang === 'ar' ? pos.labelAr : pos.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ready Preset Slides */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-white block">
                  {lang === 'ar' ? 'نماذج شرائح صيدلانية جاهزة:' : 'Sample Pharmacist Slides:'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {PRESET_PIP_SLIDES.map((slide) => (
                    <div
                      key={slide.id}
                      onClick={() =>
                        onUpdatePipOverlay &&
                        onUpdatePipOverlay({
                          ...pipOverlay,
                          enabled: true,
                          imageUrl: slide.imageUrl,
                          title: slide.titleArabic,
                        })
                      }
                      className="bg-slate-950 p-2 rounded-xl border border-slate-800 hover:border-cyan-400 text-right cursor-pointer group transition-all"
                    >
                      <div className="h-20 rounded-lg overflow-hidden bg-black mb-1.5 border border-white/10">
                        <img
                          src={slide.imageUrl}
                          alt={slide.titleArabic}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-200 line-clamp-1">
                        {slide.titleArabic}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom PIP Upload */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => pipFileInputRef.current?.click()}
                  className="w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-700 hover:border-cyan-400 text-xs text-slate-300 hover:text-white bg-slate-900/60 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Upload size={14} className="text-cyan-400" />
                  <span>{lang === 'ar' ? 'رفع صورة شريحة مخصصة من جهازك' : 'Upload custom slide image'}</span>
                </button>
                <input
                  ref={pipFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePipUpload}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* TAB 3: MOUTH & LIP ALIGNMENT ON REPLACED IMAGE */}
          {activeTab === 'mouth_adjust' && (
            <div className="space-y-4">
              <div className="bg-amber-950/30 border border-amber-500/30 p-3.5 rounded-xl flex items-start gap-3">
                <Sliders size={18} className="text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h4 className="text-amber-300 font-bold">
                    {lang === 'ar' ? 'معايرة موضع الفم على الصورة المستبدلة' : 'Lip-Sync Alignment for Replaced Photo'}
                  </h4>
                  <p className="text-slate-300 text-[11px] mt-0.5">
                    {lang === 'ar'
                      ? 'عند رفع صورة شخصية جديدة، يمكنك ضبط إحداثيات موضع الشفاه رأسياً وأفقياً بدقة لتتطابق تماماً مع ملامح الوجه أثناء الحديث.'
                      : 'Fine-tune the mouth position (X and Y percentage) so the reactive lips overlay precisely onto any custom uploaded portrait.'}
                  </p>
                </div>
              </div>

              {/* Live Preview Box with Target Crosshair */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <div className="w-36 h-48 rounded-xl overflow-hidden relative bg-black border border-slate-700 shadow-xl shrink-0">
                  <img
                    src={activePhotoSrc}
                    alt="Preview"
                    className="w-full h-full object-cover object-top"
                  />
                  {/* Calibrated mouth crosshair */}
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all"
                    style={{
                      left: `${lipCalibration.posX ?? 50}%`,
                      top: `${lipCalibration.posY ?? 43}%`,
                    }}
                  >
                    <div className="w-8 h-4 rounded-full border-2 border-rose-400 bg-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.8)] animate-pulse" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                  <div className="absolute bottom-1 right-1 text-[9px] bg-black/80 text-white font-mono px-1 rounded">
                    X:{lipCalibration.posX ?? 50}% Y:{lipCalibration.posY ?? 43}%
                  </div>
                </div>

                {/* Calibration Sliders */}
                <div className="flex-1 w-full space-y-3 text-xs">
                  {/* Y Position */}
                  <div>
                    <div className="flex justify-between items-center mb-1 text-slate-300 font-semibold">
                      <span>{lang === 'ar' ? 'الموضع الرأسي للشفاه (Y Position):' : 'Vertical Y (%):'}</span>
                      <span className="text-amber-400 font-mono font-bold">{lipCalibration.posY ?? 43}%</span>
                    </div>
                    <input
                      type="range"
                      min="35"
                      max="65"
                      step="0.2"
                      value={lipCalibration.posY ?? 43}
                      onChange={(e) =>
                        onUpdateLipCalibration &&
                        onUpdateLipCalibration({ posY: parseFloat(e.target.value) })
                      }
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  {/* X Position */}
                  <div>
                    <div className="flex justify-between items-center mb-1 text-slate-300 font-semibold">
                      <span>{lang === 'ar' ? 'الموضع الأفقي للشفاه (X Position):' : 'Horizontal X (%):'}</span>
                      <span className="text-amber-400 font-mono font-bold">{lipCalibration.posX ?? 50}%</span>
                    </div>
                    <input
                      type="range"
                      min="40"
                      max="60"
                      step="0.2"
                      value={lipCalibration.posX ?? 50}
                      onChange={(e) =>
                        onUpdateLipCalibration &&
                        onUpdateLipCalibration({ posX: parseFloat(e.target.value) })
                      }
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  {/* Scale & Lip Color */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="text-slate-400 text-[11px] block mb-1">
                        {lang === 'ar' ? 'حجم الفم (Scale):' : 'Mouth Scale:'}
                      </span>
                      <input
                        type="range"
                        min="0.7"
                        max="1.5"
                        step="0.05"
                        value={lipCalibration.scaleX ?? 1.0}
                        onChange={(e) =>
                          onUpdateLipCalibration &&
                          onUpdateLipCalibration({
                            scaleX: parseFloat(e.target.value),
                            scaleY: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <span className="text-slate-400 text-[11px] block mb-1">
                        {lang === 'ar' ? 'لون أحمر الشفاه:' : 'Lip Color:'}
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={lipCalibration.lipColor || '#cf5366'}
                          onChange={(e) =>
                            onUpdateLipCalibration &&
                            onUpdateLipCalibration({ lipColor: e.target.value })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                        />
                        <span className="text-slate-300 font-mono text-[11px]">
                          {lipCalibration.lipColor || '#cf5366'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Test Speech Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        onTestSpeech &&
                        onTestSpeech('أهلاً بكم في البث المباشر، تم ضبط محاذاة الشفاه بنجاح تام!')
                      }
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white font-bold text-xs py-2 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      <Play size={13} fill="white" />
                      <span>{lang === 'ar' ? 'اختبار النطق وحركة الشفاه على الصورة الآن 🔊' : 'Test Speech on Image'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Sparkles size={13} className="text-rose-400" />
            <span>{lang === 'ar' ? 'التغييرات تنعكس فوراً على شاشة البث المباشر' : 'Changes apply immediately to live canvas'}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
          >
            {lang === 'ar' ? 'تم وحفظ التعديلات ✓' : 'Done & Apply ✓'}
          </button>
        </div>
      </div>
    </div>
  );
};
