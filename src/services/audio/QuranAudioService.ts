/**
 * Plays real Quran recitation from Mishary Rashid Alafasy.
 * Fetches audio URLs from api.alquran.cloud (free, reliable API).
 * Falls back to TTS if the audio fails to load.
 */
class QuranAudioService {
  private currentAudio: HTMLAudioElement | null = null;

  /** Fetch the audio URL for a specific ayah from the API */
  private async fetchAyahUrl(surahNumber: number, ayahNumber: number): Promise<string | null> {
    try {
      const response = await fetch(
        `https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumber}/ar.alafasy`,
        { cache: 'force-cache' },
      );

      if (!response.ok) return null;

      const json = await response.json();
      return json?.data?.audio ?? null;
    } catch {
      return null;
    }
  }

  /** Play a single ayah with Sheikh Mishary Alafasy recitation */
  async playAyah(surahNumber: number, ayahNumber: number): Promise<boolean> {
    this.stop();

    const url = await this.fetchAyahUrl(surahNumber, ayahNumber);
    if (!url) return false;

    return new Promise((resolve) => {
      const audio = new Audio(url);
      this.currentAudio = audio;

      let resolved = false;

      audio.onended = () => {
        if (!resolved) { resolved = true; resolve(true); }
      };

      audio.onerror = () => {
        if (!resolved) { resolved = true; resolve(false); }
      };

      audio.play().catch(() => {
        if (!resolved) { resolved = true; resolve(false); }
      });

      // 20-second timeout for longer ayahs
      setTimeout(() => {
        if (!resolved) { resolved = true; resolve(true); }
      }, 20000);
    });
  }

  /** Play the first ayah of a surah */
  async playFirstAyah(surahNumber: number): Promise<boolean> {
    return this.playAyah(surahNumber, 1);
  }

  /** Play the full surah ayah by ayah */
  async playFullSurah(surahNumber: number, ayahCount: number): Promise<void> {
    this.stop();
    for (let i = 1; i <= ayahCount; i++) {
      await this.playAyah(surahNumber, i);
    }
  }

  /** Stop playback */
  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }
}

export const quranAudio = new QuranAudioService();
