export type SpeechMode = 'en' | 'hi' | 'bilingual';

export interface SpeechState {
  supported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  currentTitle: string;
  currentText: string;
  rate: number;
  mode: SpeechMode;
  selectedVoiceURI: string;
  voices: SpeechSynthesisVoice[];
}

type Listener = (state: SpeechState) => void;

class SharedSpeechController {
  private listeners = new Set<Listener>();
  private state: SpeechState = {
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    isSpeaking: false,
    isPaused: false,
    currentTitle: '',
    currentText: '',
    rate: 1.0,
    mode: 'en',
    selectedVoiceURI: '',
    voices: [],
  };
  private queue: Array<{ text: string; lang: string }> = [];
  private activeId = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const list = window.speechSynthesis.getVoices();
        this.state = {
          ...this.state,
          voices: list,
          selectedVoiceURI: this.state.selectedVoiceURI || list[0]?.voiceURI || '',
        };
        this.notify();
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): SpeechState {
    return this.state;
  }

  private notify() {
    for (const l of this.listeners) l(this.state);
  }

  setRate(rate: number) {
    this.state = { ...this.state, rate: Math.min(1.6, Math.max(0.6, rate)) };
    this.notify();
  }

  setMode(mode: SpeechMode) {
    this.state = { ...this.state, mode };
    this.notify();
  }

  setVoiceURI(voiceURI: string) {
    this.state = { ...this.state, selectedVoiceURI: voiceURI };
    this.notify();
  }

  stop() {
    this.activeId += 1;
    this.queue = [];
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.state = {
      ...this.state,
      isSpeaking: false,
      isPaused: false,
    };
    this.notify();
  }

  pause() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && this.state.isSpeaking && !this.state.isPaused) {
      window.speechSynthesis.pause();
      this.state = { ...this.state, isPaused: true };
      this.notify();
    }
  }

  resume() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && this.state.isPaused) {
      window.speechSynthesis.resume();
      this.state = { ...this.state, isPaused: false };
      this.notify();
    }
  }

  speak(title: string, textEn: string, textHi?: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    // Always stop previous utterance so two voices never play simultaneously
    this.stop();
    const sessionId = ++this.activeId;

    const cleanEn = textEn.trim();
    const cleanHi = (textHi || textEn).trim();

    if (this.state.mode === 'bilingual' && textHi && textHi.trim() !== cleanEn) {
      this.queue = [
        { text: cleanEn, lang: 'en-IN' },
        { text: cleanHi, lang: 'hi-IN' },
      ];
    } else if (this.state.mode === 'hi') {
      this.queue = [{ text: cleanHi, lang: 'hi-IN' }];
    } else {
      this.queue = [{ text: cleanEn, lang: 'en-IN' }];
    }

    this.state = {
      ...this.state,
      currentTitle: title,
      currentText: this.queue.map((q) => q.text).join(' — '),
      isSpeaking: true,
      isPaused: false,
    };
    this.notify();

    this.playNext(sessionId);
  }

  private playNext(sessionId: number) {
    if (sessionId !== this.activeId) return;
    const item = this.queue.shift();
    if (!item) {
      this.state = { ...this.state, isSpeaking: false, isPaused: false };
      this.notify();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.rate = this.state.rate;
    utterance.lang = item.lang;

    const preferredVoice =
      this.state.voices.find((v) =>
        item.lang.startsWith('hi') ? v.lang.toLowerCase().includes('hi') : v.voiceURI === this.state.selectedVoiceURI
      ) ||
      this.state.voices.find((v) => v.lang.toLowerCase().startsWith(item.lang.slice(0, 2)));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      if (sessionId === this.activeId) {
        this.playNext(sessionId);
      }
    };
    utterance.onerror = () => {
      if (sessionId === this.activeId) {
        this.state = { ...this.state, isSpeaking: false, isPaused: false };
        this.notify();
      }
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const speechController = new SharedSpeechController();
