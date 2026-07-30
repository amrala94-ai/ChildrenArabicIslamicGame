type AudioCallback = () => void;

class AudioServiceImpl {
  private queue: Array<{
    text: string;
    rate: number;
    pitch: number;
    resolve: AudioCallback;
  }> = [];
  private speaking = false;
  private enabled = true;

  isAvailable(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  getArabicVoices(): SpeechSynthesisVoice[] {
    if (!this.isAvailable()) return [];
    return window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('ar'));
  }

  private getBestVoice(): SpeechSynthesisVoice | null {
    const voices = this.getArabicVoices();
    const preferred = voices.find(
      (v) => v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Majed'),
    );
    return preferred || voices[0] || null;
  }

  /** Speak text, queued after any currently-playing speech */
  speak(text: string, options: { rate?: number; pitch?: number } = {}): Promise<void> {
    const { rate = 0.75, pitch = 1.0 } = options;

    return new Promise((resolve) => {
      if (!this.isAvailable() || !this.enabled) {
        resolve();
        return;
      }

      this.queue.push({ text, rate, pitch, resolve });
      this.processNext();
    });
  }

  /** Speak immediately — cancels all pending and current speech first */
  speakNow(text: string, options: { rate?: number; pitch?: number } = {}): Promise<void> {
    this.cancel();
    return this.speak(text, options);
  }

  private processNext(): void {
    if (this.speaking || this.queue.length === 0) return;

    this.speaking = true;
    const item = this.queue.shift()!;

    const synth = window.speechSynthesis;
    const utter = new SpeechSynthesisUtterance(item.text);
    utter.lang = 'ar-SA';
    utter.rate = item.rate;
    utter.pitch = item.pitch;

    const voice = this.getBestVoice();
    if (voice) utter.voice = voice;

    utter.onend = () => {
      this.speaking = false;
      item.resolve();
      this.processNext();
    };

    utter.onerror = () => {
      this.speaking = false;
      item.resolve();
      this.processNext();
    };

    synth.speak(utter);
  }

  /**
   * Speak a letter with its correct sound.
   * Uses a contextual phrase to guide the TTS engine:
   * "[letter with fatha] ... مثل [example word]" which gives the TTS
   * enough context to pronounce the letter sound accurately.
   * e.g., "بَ ... مثل بطة" → "ba ... like batta"
   */
  speakLetter(letter: {
    isolated: string;
    name: string;
    exampleWord?: string;
    diacriticVariants?: Array<{ diacritic: string; result: string }>;
  }): Promise<void> {
    const fathaVariant = letter.diacriticVariants?.find((v) => v.diacritic === 'fatha');
    const sound = fathaVariant?.result ?? letter.isolated;

    if (letter.exampleWord) {
      // "ba ... like batta" — the TTS pronounces this much more accurately
      // than an isolated letter sound
      return this.speakNow(`${sound} ... مثل ${letter.exampleWord}`, { rate: 0.6 });
    }
    return this.speakNow(`${letter.isolated}: ${sound}`, { rate: 0.65 });
  }

  /** Speak a word — cancels any pending speech first */
  speakWord(word: { arabic: string }): Promise<void> {
    return this.speakNow(word.arabic, { rate: 0.65 });
  }

  /** Speak a number */
  speakNumber(number: { word: string }): Promise<void> {
    return this.speakNow(number.word, { rate: 0.7 });
  }

  cancel(): void {
    if (this.isAvailable()) {
      window.speechSynthesis.cancel();
    }
    // Resolve all pending promises
    const pending = this.queue.splice(0);
    pending.forEach((item) => item.resolve());
    this.speaking = false;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.cancel();
  }

  getEnabled(): boolean {
    return this.enabled;
  }
}

export const audioService = new AudioServiceImpl();
