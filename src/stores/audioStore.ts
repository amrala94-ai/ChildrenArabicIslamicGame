import { create } from 'zustand';
import { audioService } from '@/services/audio/AudioService';

interface AudioState {
  enabled: boolean;
  toggle: () => void;
  setEnabled: (enabled: boolean) => void;
  speak: (text: string, options?: { rate?: number; pitch?: number }) => Promise<void>;
  speakNow: (text: string, options?: { rate?: number; pitch?: number }) => Promise<void>;
  speakLetter: (letter: {
    isolated: string;
    name: string;
    exampleWord?: string;
    diacriticVariants?: Array<{ diacritic: string; result: string }>;
  }) => Promise<void>;
  speakWord: (word: { arabic: string }) => Promise<void>;
  speakNumber: (number: { word: string }) => Promise<void>;
  cancel: () => void;
}

export const useAudioStore = create<AudioState>()(() => ({
  enabled: audioService.getEnabled(),

  toggle: () => {
    const next = !audioService.getEnabled();
    audioService.setEnabled(next);
    // Force re-render by returning new state — zustand v5 requires set()
    useAudioStore.setState({ enabled: next });
  },

  setEnabled: (enabled: boolean) => {
    audioService.setEnabled(enabled);
    useAudioStore.setState({ enabled });
  },

  speak: (text, options) => audioService.speak(text, options),
  speakNow: (text, options) => audioService.speakNow(text, options),
  speakLetter: (letter) => audioService.speakLetter(letter),
  speakWord: (word) => audioService.speakWord(word),
  speakNumber: (number) => audioService.speakNumber(number),
  cancel: () => audioService.cancel(),
}));
