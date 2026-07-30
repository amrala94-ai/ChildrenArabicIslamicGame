import { createContext } from 'react';
import type { GameContextValue } from '@/features/games/types';

export const GameContext = createContext<GameContextValue | null>(null);
