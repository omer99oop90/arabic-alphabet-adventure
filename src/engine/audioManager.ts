import { LETTER_BY_ID } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import type { AudioSettings } from '../types/game';
import { DEFAULT_AUDIO_SETTINGS } from './storage';

export type SfxName =
  | 'click'
  | 'pop'
  | 'drag'
  | 'drop'
  | 'success'
  | 'gentle_oops'
  | 'star'
  | 'flip'
  | 'whistle'
  | 'fanfare';

class AudioManager {
  private settings: AudioSettings = { ...DEFAULT_AUDIO_SETTINGS };
  private ctx: AudioContext | null = null;
  private currentVoice: HTMLAudioElement | null = null;
  private audioCache = new Map<string, HTMLAudioElement>();
  private musicTimer: number | null = null;
  private musicStep = 0;

  public setSettings(next: AudioSettings): void {
    const prevMusic = this.settings.musicEnabled;
    this.settings = { ...next };
    if (this.currentVoice) {
      this.currentVoice.volume = next.voiceVolume;
      this.currentVoice.playbackRate = next.speechRate;
    }
    if (!next.musicEnabled && prevMusic) {
      this.stopMusic();
    } else if (next.musicEnabled && !prevMusic) {
      this.startMusic();
    }
  }

  public getSettings(): AudioSettings {
    return this.settings;
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureCtx();
    if (this.settings.musicEnabled && this.musicTimer === null) {
      this.startMusic();
    }
  }

  public stopVoice(): void {
    if (this.currentVoice) {
      this.currentVoice.pause();
      this.currentVoice.currentTime = 0;
      this.currentVoice = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  private playUrl(url: string, fallbackTextAr?: string): void {
    if (!this.settings.voiceEnabled) return;
    this.stopVoice();

    try {
      let audio = this.audioCache.get(url);
      if (!audio) {
        audio = new Audio(url);
        audio.preload = 'auto';
        this.audioCache.set(url, audio);
      }
      audio.currentTime = 0;
      audio.volume = Math.max(0, Math.min(1, this.settings.voiceVolume));
      audio.playbackRate = this.settings.speechRate;
      this.currentVoice = audio;

      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (fallbackTextAr) this.speakFallback(fallbackTextAr);
        });
      }
    } catch {
      if (fallbackTextAr) this.speakFallback(fallbackTextAr);
    }
  }

  private speakFallback(textAr: string): void {
    if (!this.settings.voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const utter = new SpeechSynthesisUtterance(textAr);
      utter.lang = 'ar-SA';
      utter.rate = this.settings.speechRate;
      utter.volume = this.settings.voiceVolume;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore in headless/unsupported browsers
    }
  }

  public playLetterName(letterId: string): void {
    const def = LETTER_BY_ID[letterId];
    this.playUrl(`/audio/letters/${letterId}.mp3`, def?.nameAr);
  }

  public playLetterPhonetic(letterId: string): void {
    const def = LETTER_BY_ID[letterId];
    this.playUrl(`/audio/phonetics/${letterId}.mp3`, def?.phoneticAr ?? def?.nameAr);
  }

  public playWord(wordId: string): void {
    const def = WORD_BY_ID[wordId];
    this.playUrl(`/audio/words/${wordId}.mp3`, def?.wordAr);
  }

  public playInstruction(key: string, fallbackAr?: string): void {
    this.playUrl(`/audio/instructions/${key}.mp3`, fallbackAr);
  }

  public playFeedback(key: 'great' | 'excellent' | 'hero' | 'try_again' | 'hint' | 'welcome' | 'graduation'): void {
    const map: Record<string, string> = {
      great: 'أحسنت!',
      excellent: 'ممتاز يا بطل!',
      hero: 'رائع جداً!',
      try_again: 'قريب جداً! حاول مرة أخرى',
      hint: 'تلميح لطيف: انظر جيداً إلى النقاط والشكل',
      welcome: 'أهلاً بك في مغامرة الحروف العربية!',
      graduation: 'مبارك التخرج يا بطل الحروف!',
    };
    this.playUrl(`/audio/feedback/${key}.mp3`, map[key]);
  }

  public playRandomPraise(): void {
    const keys: ('great' | 'excellent' | 'hero')[] = ['great', 'excellent', 'hero'];
    const pick = keys[Math.floor(Math.random() * keys.length)];
    this.playFeedback(pick);
  }

  public playSfx(name: SfxName): void {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const vol = Math.max(0.02, Math.min(1, this.settings.sfxVolume)) * 0.25;
    const now = ctx.currentTime;

    const tone = (
      freqStart: number,
      freqEnd: number,
      dur: number,
      type: OscillatorType = 'sine',
      delay = 0,
      gainScale = 1
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
      }
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(vol * gainScale, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (name) {
      case 'click':
        tone(520, 680, 0.07, 'triangle', 0, 0.7);
        break;
      case 'pop':
        tone(340, 880, 0.11, 'sine', 0, 1.0);
        break;
      case 'drag':
        tone(420, 480, 0.05, 'sine', 0, 0.45);
        break;
      case 'drop':
        tone(380, 580, 0.1, 'triangle', 0, 0.8);
        break;
      case 'flip':
        tone(480, 640, 0.08, 'sine', 0, 0.55);
        break;
      case 'whistle':
        tone(660, 740, 0.14, 'triangle', 0, 0.7);
        tone(880, 920, 0.2, 'triangle', 0.14, 0.7);
        break;
      case 'success':
        tone(523.25, 523.25, 0.12, 'triangle', 0, 0.9);
        tone(659.25, 659.25, 0.12, 'triangle', 0.09, 0.9);
        tone(783.99, 783.99, 0.22, 'triangle', 0.18, 1.0);
        break;
      case 'gentle_oops':
        tone(310, 235, 0.22, 'sine', 0, 0.65);
        break;
      case 'star':
        tone(784, 1046.5, 0.16, 'sine', 0, 0.9);
        tone(1046.5, 1318.5, 0.2, 'sine', 0.1, 0.8);
        break;
      case 'fanfare':
        tone(523.25, 523.25, 0.14, 'triangle', 0, 0.9);
        tone(659.25, 659.25, 0.14, 'triangle', 0.12, 0.9);
        tone(783.99, 783.99, 0.14, 'triangle', 0.24, 0.9);
        tone(1046.5, 1046.5, 0.42, 'triangle', 0.36, 1.1);
        break;
    }
  }

  public startMusic(): void {
    if (!this.settings.musicEnabled || this.musicTimer !== null || typeof window === 'undefined') {
      return;
    }
    // Gentle cheerful C-major pentatonic marimba/music-box loop
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 440.0, 523.25];
    this.musicTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled || this.settings.musicVolume <= 0.01) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const freq = melody[this.musicStep % melody.length];
      this.musicStep += 1;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const maxGain = Math.max(0.005, this.settings.musicVolume * 0.055);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(maxGain, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    }, 680);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioManager = new AudioManager();
