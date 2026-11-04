export type VisemeType =
  | 'REST'
  | 'AA' // wide open (أ، آ، ع)
  | 'EE' // wide smile (ي، إ، س)
  | 'OH' // rounded open (و، ض)
  | 'OO' // small rounded (و ممدودة)
  | 'MM' // closed lips (م، ب، ف)
  | 'TH'; // dental (ث، ذ، ظ، ل)

export type EmotionType =
  | 'friendly'
  | 'enthusiastic'
  | 'thinking'
  | 'witty'
  | 'grateful'
  | 'calm'
  | 'joyful'
  | 'serious'
  | 'encouraging';

export interface ProsodySettings {
  enabled: boolean;
  breathPauses: boolean;
  breathPauseDurationMs: number; // 60ms to 300ms pause for inhalation
  rhythmVariance: number; // 0.0 to 0.3 speed dynamic modulation
  tonalInflection: number; // 0.0 to 0.4 pitch modulation per clause type
  breathVolumeDip: boolean; // Dips audio level & mouth viseme during breathing pause
}

export interface Persona {
  id: string;
  nameArabic: string;
  nameEnglish: string;
  titleArabic: string;
  titleEnglish: string;
  descriptionArabic: string;
  descriptionEnglish: string;
  avatarTheme: 'tech_modern' | 'arabesque_warm' | 'cyber_rgb' | 'luxury_gold';
  outfit: string;
  hairStyle: string;
  eyeColor: string;
  defaultTone: string;
  voiceSpeed: number; // 0.8 to 1.3
  voicePitch: number; // 0.8 to 1.3
  voiceName: string;
  backgroundPreset: 'dubai_skyline' | 'arabesque_lounge' | 'cyber_neon' | 'studio_clean' | 'chroma_green';
  lightingMood: 'warm_golden' | 'cyber_cyan' | 'daylight' | 'sunset_glow';
  badge: string;
  videoUrl?: string;
  imageUrl?: string;
  posterUrl?: string;
}

export interface CommentItem {
  id: string;
  username: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  isGifter: boolean;
  giftName?: string;
  giftValue?: number;
  sentiment: 'positive' | 'very_positive' | 'neutral' | 'playful' | 'question';
  emotion: EmotionType;
  status: 'queued' | 'approved' | 'speaking' | 'answered' | 'flagged' | 'skipped';
  aiResponseArabic?: string;
  flaggedReason?: string;
  priorityScore: number;
}

export interface StreamSessionState {
  isLive: boolean;
  isPaused: boolean;
  isAutonomous: boolean;
  isRecovering: boolean;
  startedAt: number | null;
  viewerCount: number;
  totalLikes: number;
  totalGiftsValue: number;
  bitrateKbps: number;
  fps: number;
  droppedFrames: number;
  audioLagMs: number;
  lastHeartbeat: number;
  activePersonaId: string;
  currentTopic: string;
  rtmpConnected: boolean;
  reconnectAttempts: number;
  complianceLabelsVerified: boolean;
  breakTimerActive: boolean;
  tiktokUsername: string | null;
  tiktokConnected: boolean;
  tiktokRoomId: string | null;
  tiktokStatusMessage: string | null;
  totalSpokenReplies?: number;
  totalCommentsCount?: number;
  maxSessionMinutes?: number;
}

export interface ServerHealth {
  status: string;
  timestamp: number;
  uptimeSeconds: number;
  memoryUsageMb: {
    rss: number;
    heapUsed: number;
    heapTotal: number;
  };
  hasGeminiKey: boolean;
  watchdogStatus: string;
}

export interface TikTokComplianceData {
  platform: string;
  status: string;
  accountEligibility: {
    followerThresholdMet: boolean;
    minFollowersRequired: number;
    currentFollowers: number;
    liveStudioAccessGranted: boolean;
    ageVerificationVerified: boolean;
    regionCompliance: string;
  };
  syntheticMediaPolicy: {
    aiDisclosureBadgeRequired: boolean;
    labelApplied: boolean;
    labelFormat: string;
    watermarkRendered: boolean;
    communitySafetyChecked: boolean;
  };
  sessionRestrictions: {
    maxRecommendedContinuousHours: number;
    currentSessionUptimeMinutes: number;
    autoIntermissionScheduledMinutes: number;
    antiFatigueBreakEnabled: boolean;
    inactivityDetectionActive: boolean;
  };
  rtmpSpecs: {
    targetResolution: string;
    fps: number;
    videoBitrate: string;
    audioCodec: string;
    keyframeIntervalSeconds: number;
  };
}
