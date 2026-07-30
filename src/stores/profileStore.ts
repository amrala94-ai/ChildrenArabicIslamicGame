import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChildProfile } from '@/services/profiles/types';
import { STORAGE_KEYS } from '@/lib/constants';

interface ProfileState {
  profiles: ChildProfile[];
  activeProfileId: string | null;
  addProfile: (name: string, avatarId: string) => ChildProfile;
  removeProfile: (id: string) => void;
  setActiveProfile: (id: string) => void;
  getActiveProfile: () => ChildProfile | undefined;
  addStars: (count: number) => void;
  addBadge: (badge: string) => void;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      profiles: [],
      activeProfileId: null,

      addProfile: (name, avatarId) => {
        const profile: ChildProfile = {
          id: generateId(),
          name,
          avatarId,
          createdAt: Date.now(),
          totalStars: 0,
          badges: [],
          lastPlayedAt: Date.now(),
        };
        set((s) => ({
          profiles: [...s.profiles, profile],
          activeProfileId: s.activeProfileId ?? profile.id,
        }));
        return profile;
      },

      removeProfile: (id) => {
        set((s) => ({
          profiles: s.profiles.filter((p) => p.id !== id),
          activeProfileId: s.activeProfileId === id ? null : s.activeProfileId,
        }));
      },

      setActiveProfile: (id) => set({ activeProfileId: id }),

      getActiveProfile: () => {
        const { profiles, activeProfileId } = get();
        return profiles.find((p) => p.id === activeProfileId);
      },

      addStars: (count) => {
        set((s) => ({
          profiles: s.profiles.map((p) =>
            p.id === s.activeProfileId
              ? { ...p, totalStars: p.totalStars + count, lastPlayedAt: Date.now() }
              : p
          ),
        }));
      },

      addBadge: (badge) => {
        set((s) => ({
          profiles: s.profiles.map((p) =>
            p.id === s.activeProfileId && !p.badges.includes(badge)
              ? { ...p, badges: [...p.badges, badge] }
              : p
          ),
        }));
      },
    }),
    { name: STORAGE_KEYS.PROFILES }
  )
);
