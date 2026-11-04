import { VisemeType, ProsodySettings } from '../types';

export interface AudioEngineCallback {
  onVisemeChange: (viseme: VisemeType, mouthOpenRatio: number) => void;
  onAudioLevelChange: (level: number) => void;
  onStartSpeaking: () => void;
  onEndSpeaking: () => void;
  onProsodyBreathPause?: (durationMs: number) => void;
}

export const DEFAULT_PROSODY_SETTINGS: ProsodySettings = {
  enabled: true,
  breathPauses: true,
  breathPauseDurationMs: 140,
  rhythmVariance: 0.12,
  tonalInflection: 0.16,
  breathVolumeDip: true,
};

export interface ProsodyChunk {
  text: string;
  endingPunctuation: string;
  clauseType: 'question' | 'exclamation' | 'statement' | 'comma' | 'connector' | 'standard';
  pauseBeforeMs: number;
  pitchModifier: number;
  speedModifier: number;
}

/**
 * HumanLikeProsodyController
 * Segments Arabic text into natural prosody units and applies:
 * 1. Subtle breath pauses at syntactic punctuation and clause boundaries
 * 2. Dynamic speech rhythm variance per phrase to prevent robotic metronome cadence
 * 3. Natural tonal inflections (rising intonation on questions, energy on exclamations, statement cadence)
 */
export class HumanLikeProsodyController {
  private settings: ProsodySettings;

  constructor(initialSettings: ProsodySettings = DEFAULT_PROSODY_SETTINGS) {
    this.settings = { ...initialSettings };
  }

  public getSettings(): ProsodySettings {
    return { ...this.settings };
  }

  public updateSettings(updates: Partial<ProsodySettings>) {
    this.settings = { ...this.settings, ...updates };
  }

  /**
   * Smart Arabic syntactic chunker for natural human speech prosody
   */
  public segmentArabicText(
    text: string,
    baseSpeed: number = 1.0,
    basePitch: number = 1.0
  ): ProsodyChunk[] {
    if (!text || text.trim().length === 0) return [];

    if (!this.settings.enabled) {
      // Monotone baseline (robotic mode)
      return [
        {
          text: text.trim(),
          endingPunctuation: '',
          clauseType: 'standard',
          pauseBeforeMs: 0,
          pitchModifier: 0,
          speedModifier: 0,
        },
      ];
    }

    const raw = text.trim();
    // Split on Arabic and standard punctuation while preserving delimiters: ، ؛ ؟ ! . : \n …
    const tokenRegex = /([^،؛؟!.:\n…]+)([،؛؟!.:\n…]*)/g;
    const rawChunks: Array<{ phrase: string; punct: string }> = [];

    let match: RegExpExecArray | null;
    while ((match = tokenRegex.exec(raw)) !== null) {
      const phrase = match[1].trim();
      const punct = match[2] || '';
      if (phrase.length > 0) {
        rawChunks.push({ phrase, punct });
      }
    }

    if (rawChunks.length === 0) {
      return [
        {
          text: raw,
          endingPunctuation: '',
          clauseType: 'standard',
          pauseBeforeMs: 0,
          pitchModifier: 0,
          speedModifier: 0,
        },
      ];
    }

    const {
      breathPauses,
      breathPauseDurationMs,
      rhythmVariance,
      tonalInflection,
    } = this.settings;

    const prosodyChunks: ProsodyChunk[] = [];
    let prevPunctuation = '';

    rawChunks.forEach((chunk, index) => {
      const phrase = chunk.phrase;
      const punct = chunk.punct;

      // Determine clause type
      const isQuestion = punct.includes('؟') || punct.includes('?') ||
        /^(هل|كيف|ماذا|أين|متى|كم|من|لماذا|ليه|ايش|شو)\b/.test(phrase);
      const isExclamation = punct.includes('!') ||
        /(ما شاء الله|تبارك الله|يا هلا|تسلم|كفو|روعة|أحلى|فديتك|يا غالي|منورين)/.test(phrase);
      const isComma = punct.includes('،') || punct.includes(';') || punct.includes('؛');
      const isPeriod = punct.includes('.') || punct.includes('\n');

      let clauseType: ProsodyChunk['clauseType'] = 'standard';
      if (isQuestion) clauseType = 'question';
      else if (isExclamation) clauseType = 'exclamation';
      else if (isComma) clauseType = 'comma';
      else if (isPeriod) clauseType = 'statement';

      // 1. Natural Breath Pause Calculation (Inhalation timing)
      let pauseBeforeMs = 0;
      if (index > 0 && breathPauses) {
        if (prevPunctuation.includes('.') || prevPunctuation.includes('\n')) {
          // Full sentence boundary breath
          pauseBeforeMs = Math.round(breathPauseDurationMs * 1.35);
        } else if (prevPunctuation.includes('؟') || prevPunctuation.includes('?')) {
          // Contemplative inquiry breath
          pauseBeforeMs = Math.round(breathPauseDurationMs * 1.2);
        } else if (prevPunctuation.includes('!')) {
          // Dynamic exclamation breath
          pauseBeforeMs = Math.round(breathPauseDurationMs * 1.1);
        } else if (prevPunctuation.includes('،') || prevPunctuation.includes('؛')) {
          // Clause micro-breath
          pauseBeforeMs = Math.round(breathPauseDurationMs * 0.85);
        } else {
          // Inter-phrase cadence pause
          pauseBeforeMs = Math.round(breathPauseDurationMs * 0.65);
        }
      }

      // 2. Tonal Pitch Inflection (Eliminates flat robotic pitch)
      let pitchModifier = 0;
      if (isQuestion) {
        // High rising terminal melodic contour on question
        pitchModifier = tonalInflection * 0.85;
      } else if (isExclamation) {
        // Warm energetic tonal peak
        pitchModifier = tonalInflection * 0.75;
      } else if (isComma) {
        // Slight holding intonation indicating more to follow
        pitchModifier = tonalInflection * 0.25;
      } else if (isPeriod) {
        // Natural statement downward melodic resolution
        pitchModifier = -tonalInflection * 0.45;
      } else {
        // Gentle organic micro-drift (+/- 3%)
        const drift = (index % 2 === 0 ? 1 : -1) * 0.03 * tonalInflection;
        pitchModifier = drift;
      }

      // 3. Rhythm & Speed Variance (Eliminates metronomic robotic speed)
      let speedModifier = 0;
      if (isExclamation) {
        // Crisper, upbeat pace for greetings & excitement
        speedModifier = rhythmVariance * 0.65;
      } else if (isQuestion) {
        // Slightly deliberate tempo to invite thought
        speedModifier = -rhythmVariance * 0.45;
      } else {
        // Alternating cadence: long clauses slightly faster, punchy clauses grounded
        const wordCount = phrase.split(/\s+/).length;
        if (wordCount > 6) {
          speedModifier = rhythmVariance * 0.35;
        } else {
          speedModifier = -rhythmVariance * 0.25;
        }
      }

      prosodyChunks.push({
        text: phrase + (punct ? ` ${punct}` : ''),
        endingPunctuation: punct,
        clauseType,
        pauseBeforeMs,
        pitchModifier,
        speedModifier,
      });

      prevPunctuation = punct;
    });

    return prosodyChunks;
  }
}

class AudioLipSyncEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animFrameId: number | null = null;
  private isSpeaking: boolean = false;
  private callbacks: AudioEngineCallback | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private audioElement: HTMLAudioElement | null = null;

  private visemeSequence: VisemeType[] = ['REST'];
  private visemeIndex: number = 0;
  private lastVisemeSwitchTime: number = 0;

  // Human-Like Prosody Controller
  private prosodyController: HumanLikeProsodyController;
  private activeSpeechSessionId: number = 0;

  constructor() {
    this.prosodyController = new HumanLikeProsodyController();
  }

  public registerCallbacks(callbacks: AudioEngineCallback) {
    this.callbacks = callbacks;
  }

  public getProsodyController(): HumanLikeProsodyController {
    return this.prosodyController;
  }

  public getProsodySettings(): ProsodySettings {
    return this.prosodyController.getSettings();
  }

  public updateProsodySettings(settings: Partial<ProsodySettings>) {
    this.prosodyController.updateSettings(settings);
  }

  private initAudioContext() {
    if (!this.audioContext) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioContextClass();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.65;
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  /**
   * Speak using server-generated Gemini WAV audio or fallback to Web Speech API with Human-Like Prosody
   */
  public async speakText(
    arabicText: string,
    options: {
      base64Audio?: string;
      speed?: number;
      pitch?: number;
      voiceName?: string;
      prosody?: Partial<ProsodySettings>;
    } = {}
  ): Promise<void> {
    this.stopSpeaking();
    this.initAudioContext();

    const sessionId = ++this.activeSpeechSessionId;
    this.isSpeaking = true;
    this.callbacks?.onStartSpeaking();

    // Generate viseme pattern based on Arabic text phonetic density
    this.generateVisemesFromArabic(arabicText);

    // Apply temporary prosody override if supplied in options
    if (options.prosody) {
      this.prosodyController.updateSettings(options.prosody);
    }

    // If server returned valid Gemini 3.8 WAV base64 audio
    if (options.base64Audio) {
      try {
        await this.playBase64Wav(options.base64Audio, sessionId);
        return;
      } catch (err) {
        console.warn('WAV playback failed, falling back to Web Speech prosody synthesis:', err);
      }
    }

    // Web Speech API with Human-Like Prosody Controller
    await this.speakWithProsodyWebSpeech(arabicText, options, sessionId);
  }

  private async playBase64Wav(base64Data: string, sessionId: number): Promise<void> {
    if (!this.audioContext || !this.analyser) return;

    const audioUrl = `data:audio/wav;base64,${base64Data}`;
    this.audioElement = new Audio(audioUrl);
    this.audioElement.crossOrigin = 'anonymous';

    try {
      const source = this.audioContext.createMediaElementSource(this.audioElement);
      source.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);

      this.startAnalyserLoop();

      return new Promise<void>((resolve) => {
        if (!this.audioElement) return resolve();
        this.audioElement.onended = () => {
          if (this.activeSpeechSessionId === sessionId) {
            this.finishSpeaking();
          }
          resolve();
        };
        this.audioElement.onerror = () => {
          if (this.activeSpeechSessionId === sessionId) {
            this.finishSpeaking();
          }
          resolve();
        };
        this.audioElement.play().catch(() => {
          if (this.activeSpeechSessionId === sessionId) {
            this.finishSpeaking();
          }
          resolve();
        });
      });
    } catch {
      // If media element source fails (browser security/re-attach)
      return new Promise<void>((resolve) => {
        if (!this.audioElement) return resolve();
        this.audioElement.onended = () => {
          if (this.activeSpeechSessionId === sessionId) {
            this.finishSpeaking();
          }
          resolve();
        };
        this.audioElement.play().catch(resolve);
      });
    }
  }

  /**
   * Natural Human-Like Prosody Web Speech Synthesizer
   * Splits sentences into expressive chunks with breath delays and pitch/cadence inflections
   */
  private async speakWithProsodyWebSpeech(
    arabicText: string,
    options: { speed?: number; pitch?: number },
    sessionId: number
  ): Promise<void> {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser.');
      this.simulateSpeechWithoutAudio(arabicText);
      return;
    }

    window.speechSynthesis.cancel();

    const baseSpeed = options.speed ?? 0.98;
    const basePitch = options.pitch ?? 1.04;
    const prosodySettings = this.prosodyController.getSettings();

    // Segment text using Human-Like Prosody Controller
    const chunks = this.prosodyController.segmentArabicText(arabicText, baseSpeed, basePitch);

    // Detect highest-fidelity Arabic voice (prioritizing natural feminine Arabic voices)
    const voices = window.speechSynthesis.getVoices();
    const femaleArabicVoice =
      voices.find((v) =>
        v.lang.startsWith('ar') &&
        (v.name.toLowerCase().includes('laila') ||
          v.name.toLowerCase().includes('salma') ||
          v.name.toLowerCase().includes('zeina') ||
          v.name.toLowerCase().includes('hoda') ||
          v.name.toLowerCase().includes('mariam') ||
          v.name.toLowerCase().includes('fatima') ||
          v.name.toLowerCase().includes('female') ||
          v.name.toLowerCase().includes('siri'))
      ) ||
      voices.find((v) => v.lang.startsWith('ar') || v.lang.includes('SA') || v.lang.includes('EG') || v.lang.includes('AE')) ||
      voices.find((v) => v.name.toLowerCase().includes('arabic') || v.name.toLowerCase().includes('maged') || v.name.toLowerCase().includes('tarik')) ||
      null;

    const chosenVoice = femaleArabicVoice;
    const chosenLang = femaleArabicVoice ? femaleArabicVoice.lang : 'ar-SA';

    // Sequential utterance runner with inter-clause breath pauses
    for (let i = 0; i < chunks.length; i++) {
      if (this.activeSpeechSessionId !== sessionId || !this.isSpeaking) {
        return;
      }

      const chunk = chunks[i];

      // Subtle breath pause before speaking this clause
      if (chunk.pauseBeforeMs > 0 && prosodySettings.breathPauses) {
        if (prosodySettings.breathVolumeDip) {
          // Relax mouth & volume during breathing inhalation
          this.callbacks?.onVisemeChange('REST', 0.05);
          this.callbacks?.onAudioLevelChange(0.04);
        }
        this.callbacks?.onProsodyBreathPause?.(chunk.pauseBeforeMs);

        await new Promise((resolve) => setTimeout(resolve, chunk.pauseBeforeMs));

        if (this.activeSpeechSessionId !== sessionId || !this.isSpeaking) {
          return;
        }
      }

      // Compute dynamic inflection pitch & rhythm speed
      const targetPitch = Math.max(0.7, Math.min(1.45, basePitch * (1 + chunk.pitchModifier)));
      const targetRate = Math.max(0.7, Math.min(1.4, baseSpeed * (1 + chunk.speedModifier)));

      await this.speakUtteranceChunk(chunk.text, {
        voice: chosenVoice,
        lang: chosenLang,
        pitch: targetPitch,
        rate: targetRate,
      }, sessionId);
    }

    if (this.activeSpeechSessionId === sessionId) {
      this.finishSpeaking();
    }
  }

  private speakUtteranceChunk(
    chunkText: string,
    config: {
      voice: SpeechSynthesisVoice | null;
      lang: string;
      pitch: number;
      rate: number;
    },
    sessionId: number
  ): Promise<void> {
    return new Promise<void>((resolve) => {
      if (this.activeSpeechSessionId !== sessionId || !this.isSpeaking) {
        return resolve();
      }

      const utterance = new SpeechSynthesisUtterance(chunkText);
      this.currentUtterance = utterance;

      if (config.voice) {
        utterance.voice = config.voice;
      }
      utterance.lang = config.lang;
      utterance.pitch = config.pitch;
      utterance.rate = config.rate;

      let simPhase = Math.random() * 2;
      const simInterval = setInterval(() => {
        if (!this.isSpeaking || this.activeSpeechSessionId !== sessionId) {
          clearInterval(simInterval);
          return;
        }
        simPhase += 0.38;
        // Natural human vocal envelope wave with pitch-responsive resonance
        const wave = (Math.sin(simPhase) + 1) * 0.36;
        const noise = (Math.random() - 0.5) * 0.22;
        const simLevel = Math.max(0.12, Math.min(0.96, 0.42 + wave + noise));
        this.callbacks?.onAudioLevelChange(simLevel);
        this.stepViseme(simLevel);
      }, 80);

      utterance.onend = () => {
        clearInterval(simInterval);
        resolve();
      };

      utterance.onerror = (e) => {
        clearInterval(simInterval);
        console.info('[SpeechSynthesis] Chunk finished/interrupted:', e?.error || 'ended');
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  private simulateSpeechWithoutAudio(text: string) {
    const estimatedDurationMs = Math.max(2000, text.length * 90);
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= estimatedDurationMs) {
        clearInterval(interval);
        this.finishSpeaking();
        return;
      }
      const lvl = 0.4 + Math.random() * 0.5;
      this.callbacks?.onAudioLevelChange(lvl);
      this.stepViseme(lvl);
    }, 100);
  }

  private startAnalyserLoop() {
    if (!this.analyser) return;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    const loop = () => {
      if (!this.isSpeaking || !this.analyser) return;

      this.analyser.getByteFrequencyData(dataArray);

      // Calculate average volume
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const average = sum / dataArray.length;
      const normalizedLevel = Math.min(1.0, average / 110);

      this.callbacks?.onAudioLevelChange(normalizedLevel);
      this.stepViseme(normalizedLevel);

      this.animFrameId = requestAnimationFrame(loop);
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  private stepViseme(volumeLevel: number) {
    const now = performance.now();
    if (volumeLevel < 0.08) {
      this.callbacks?.onVisemeChange('REST', 0.05);
      return;
    }

    // Switch visemes smoothly according to rhythm tempo
    if (now - this.lastVisemeSwitchTime > 125) {
      this.visemeIndex = (this.visemeIndex + 1) % this.visemeSequence.length;
      this.lastVisemeSwitchTime = now;
    }

    const currentViseme = this.visemeSequence[this.visemeIndex] || 'AA';
    this.callbacks?.onVisemeChange(currentViseme, volumeLevel);
  }

  private generateVisemesFromArabic(text: string) {
    const seq: VisemeType[] = [];
    for (const char of text) {
      if ('اأإآىعحه'.includes(char)) {
        seq.push('AA');
      } else if ('يئسزش'.includes(char)) {
        seq.push('EE');
      } else if ('وؤضطظق'.includes(char)) {
        seq.push('OH');
      } else if ('مبف'.includes(char)) {
        seq.push('MM');
      } else if ('تثدذلنر'.includes(char)) {
        seq.push('TH');
      } else if (char === ' ') {
        seq.push('REST');
      }
    }
    this.visemeSequence = seq.length > 0 ? seq : ['REST', 'AA', 'EE', 'OH', 'MM'];
    this.visemeIndex = 0;
  }

  public stopSpeaking() {
    this.activeSpeechSessionId++;
    this.isSpeaking = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
      this.audioElement = null;
    }
    this.callbacks?.onVisemeChange('REST', 0);
    this.callbacks?.onAudioLevelChange(0);
    this.callbacks?.onEndSpeaking();
  }

  private finishSpeaking() {
    this.isSpeaking = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.callbacks?.onVisemeChange('REST', 0);
    this.callbacks?.onAudioLevelChange(0);
    this.callbacks?.onEndSpeaking();
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getAudioContext(): AudioContext | null {
    return this.audioContext;
  }
}

export const audioLipSyncEngine = new AudioLipSyncEngine();
