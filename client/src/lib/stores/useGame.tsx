import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "ready" | "playing" | "ended";

interface GameState {
  phase: GamePhase;
  unlockedWeapons: string[];
  weaponEnergy: { [key: string]: number };
  score: number;
  currentStage: number;
  bossesDefeated: number;
  
  // Actions
  start: () => void;
  restart: () => void;
  end: () => void;
  unlockWeapon: (weaponName: string) => void;
  useWeaponEnergy: (weaponName: string, amount: number) => boolean;
  restoreWeaponEnergy: (weaponName: string, amount: number) => void;
  addScore: (points: number) => void;
  setStage: (stage: number) => void;
  incrementBossesDefeated: () => void;
  resetGame: () => void;
}

const initialWeaponEnergy = {
  'Mega Buster': 999,
  'Fire Storm': 28,
  'Ice Beam': 28,
  'Thunder Bolt': 28,
  'Wind Cutter': 28
};

export const useGame = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "ready",
    unlockedWeapons: ['Mega Buster'],
    weaponEnergy: { ...initialWeaponEnergy },
    score: 0,
    currentStage: 0,
    bossesDefeated: 0,
    
    start: () => {
      set((state) => {
        if (state.phase === "ready") {
          return { phase: "playing" };
        }
        return {};
      });
    },
    
    restart: () => {
      set(() => ({ phase: "ready" }));
    },
    
    end: () => {
      set((state) => {
        if (state.phase === "playing") {
          return { phase: "ended" };
        }
        return {};
      });
    },

    unlockWeapon: (weaponName: string) => {
      set((state) => {
        if (!state.unlockedWeapons.includes(weaponName)) {
          console.log(`Weapon unlocked: ${weaponName}`);
          return { 
            unlockedWeapons: [...state.unlockedWeapons, weaponName],
            bossesDefeated: state.bossesDefeated + 1
          };
        }
        return {};
      });
    },

    useWeaponEnergy: (weaponName: string, amount: number) => {
      const state = get();
      const currentEnergy = state.weaponEnergy[weaponName] || 0;
      
      if (weaponName === 'Mega Buster' || currentEnergy >= amount) {
        if (weaponName !== 'Mega Buster') {
          set((state) => ({
            weaponEnergy: {
              ...state.weaponEnergy,
              [weaponName]: Math.max(0, currentEnergy - amount)
            }
          }));
        }
        return true;
      }
      return false;
    },

    restoreWeaponEnergy: (weaponName: string, amount: number) => {
      set((state) => ({
        weaponEnergy: {
          ...state.weaponEnergy,
          [weaponName]: Math.min(28, (state.weaponEnergy[weaponName] || 0) + amount)
        }
      }));
    },

    addScore: (points: number) => {
      set((state) => ({ score: state.score + points }));
    },

    setStage: (stage: number) => {
      set(() => ({ currentStage: stage }));
    },

    incrementBossesDefeated: () => {
      set((state) => ({ bossesDefeated: state.bossesDefeated + 1 }));
    },

    resetGame: () => {
      set(() => ({
        phase: "ready",
        unlockedWeapons: ['Mega Buster'],
        weaponEnergy: { ...initialWeaponEnergy },
        score: 0,
        currentStage: 0,
        bossesDefeated: 0
      }));
    }
  }))
);
