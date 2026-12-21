/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VoiceOption {
  voice: SpeechSynthesisVoice;
  name: string;
  lang: string;
  isDefault: boolean;
}

export interface SpeechPlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  currentChunkIndex: number;
  rate: number;
  volume: number;
  selectedVoiceName: string | null;
}

class AudioService {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private recognition: any = null;
  private isListening: boolean = false;
  private listeners: Set<(state: SpeechPlaybackState) => void> = new Set();
  private audioCtx: AudioContext | null = null;

  private state: SpeechPlaybackState = {
    isPlaying: false,
    isPaused: false,
    currentChunkIndex: 0,
    rate: 1.0,
    volume: 1.0,
    selectedVoiceName: null
  };

  // Literal input protection buffer
  private rawTranscriptsHistory: string[] = [];
  private lastVerbatimInput: string = '';

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  private loadVoices(): void {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
    if (!this.state.selectedVoiceName && this.voices.length > 0) {
      // Prefer an English or standard voice
      const preferred =
        this.voices.find((v) => v.lang.startsWith('en') && v.name.includes('Natural')) ||
        this.voices.find((v) => v.lang.startsWith('en')) ||
        this.voices[0];
      this.state.selectedVoiceName = preferred.name;
    }
  }

  public getVoices(): VoiceOption[] {
    if (!this.synth) return [];
    if (this.voices.length === 0) {
      this.loadVoices();
    }
    return this.voices.map((v) => ({
      voice: v,
      name: v.name,
      lang: v.lang,
      isDefault: v.default
    }));
  }

  public subscribe(callback: (state: SpeechPlaybackState) => void): () => void {
    this.listeners.add(callback);
    callback(this.state);
    return () => this.listeners.delete(callback);
  }

  private notify(): void {
    this.listeners.forEach((cb) => cb({ ...this.state }));
  }

  public setRate(rate: number): void {
    this.state.rate = rate;
    this.notify();
    if (this.state.isPlaying && this.currentUtterance) {
      // Re-trigger with updated rate
    }
  }

  public setVolume(volume: number): void {
    this.state.volume = volume;
    this.notify();
  }

  public setVoice(voiceName: string): void {
    this.state.selectedVoiceName = voiceName;
    this.notify();
  }

  public speak(
    text: string,
    chunkIndex: number = 0,
    onComplete?: () => void
  ): void {
    if (!this.synth) {
      console.warn('Speech synthesis not available in this browser environment.');
      return;
    }

    this.stop();

    // Clean text of non-readable markup
    const cleanText = text.replace(/#+\s*/g, '').replace(/\*+/g, '').trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = this.state.rate;
    utterance.volume = this.state.volume;

    if (this.state.selectedVoiceName) {
      const match = this.voices.find((v) => v.name === this.state.selectedVoiceName);
      if (match) utterance.voice = match;
    }

    utterance.onstart = () => {
      this.state.isPlaying = true;
      this.state.isPaused = false;
      this.state.currentChunkIndex = chunkIndex;
      this.notify();
    };

    utterance.onend = () => {
      this.state.isPlaying = false;
      this.state.isPaused = false;
      this.currentUtterance = null;
      this.notify();
      if (onComplete) onComplete();
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      this.state.isPlaying = false;
      this.state.isPaused = false;
      this.currentUtterance = null;
      this.notify();
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  public pause(): void {
    if (this.synth && this.state.isPlaying && !this.state.isPaused) {
      this.synth.pause();
      this.state.isPaused = true;
      this.notify();
    }
  }

  public resume(): void {
    if (this.synth && this.state.isPaused) {
      this.synth.resume();
      this.state.isPaused = false;
      this.notify();
    }
  }

  public stop(): void {
    if (this.synth) {
      this.synth.cancel();
      this.state.isPlaying = false;
      this.state.isPaused = false;
      this.currentUtterance = null;
      this.notify();
    }
  }

  public getState(): SpeechPlaybackState {
    return { ...this.state };
  }

  // Web Audio Harmonic Sacred Chime (432Hz & 528Hz tuning)
  public playSacredChime(): void {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtxClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;

      // Base note: 432 Hz
      const osc1 = this.audioCtx.createOscillator();
      const gain1 = this.audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(432, now);
      gain1.gain.setValueAtTime(0.18, now);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
      osc1.connect(gain1);
      gain1.connect(this.audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 2.5);

      // Harmonizing overtone: 528 Hz (Love / Healing frequency)
      const osc2 = this.audioCtx.createOscillator();
      const gain2 = this.audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(528, now + 0.1);
      gain2.gain.setValueAtTime(0.12, now + 0.1);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc2.connect(gain2);
      gain2.connect(this.audioCtx.destination);
      osc2.start(now + 0.1);
      osc2.stop(now + 2.8);
    } catch (e) {
      // AudioContext disallowed before user interaction
    }
  }

  // Voice Dictation (Speech-to-Text) with Verbatim Input Protection
  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  public startListening(
    onTranscript: (verbatimTranscript: string, isFinal: boolean) => void,
    onError?: (error: string) => void
  ): boolean {
    if (!this.isSpeechRecognitionSupported()) {
      if (onError) onError('Speech recognition not supported in this browser.');
      return false;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SpeechRec();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => {
      this.isListening = true;
    };

    this.recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          final += item[0].transcript;
        } else {
          interim += item[0].transcript;
        }
      }

      const currentText = (final || interim).trim();
      if (currentText) {
        this.lastVerbatimInput = currentText;
        if (final) {
          this.rawTranscriptsHistory.push(final.trim());
        }
        onTranscript(currentText, Boolean(final));
      }
    };

    this.recognition.onerror = (event: any) => {
      this.isListening = false;
      if (onError) onError(event.error || 'Recognition error');
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    try {
      this.recognition.start();
      return true;
    } catch (err: any) {
      if (onError) onError(err.message || 'Could not start recognition');
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore
      }
      this.isListening = false;
    }
  }

  public getIsListening(): boolean {
    return this.isListening;
  }

  // Protected verbatim input retrieval for 1-step undo
  public getLastVerbatimInput(): string {
    return this.lastVerbatimInput;
  }

  public getRawTranscriptsHistory(): string[] {
    return [...this.rawTranscriptsHistory];
  }
}

export const audioService = new AudioService();
