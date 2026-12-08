import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";

export type DiscoveryViewMode = "deck" | "grid";

export type UndoSwipeActionType = "pass" | "like" | "mutual_accept";

export interface DiscoveryFilters {
  ageMin: number | null;
  ageMax: number | null;
  heightMin: number | null; // cm
  heightMax: number | null; // cm
  city: string;
  nativeLocation: string;
  workLocation: string;
  workCountry: string;
  caste: string;
  education: string;
  maritalStatus: string;
  diet: string;
  verifiedOnly: boolean;
  shortlistedOnly: boolean;
}

export interface UndoSwipeEntry {
  userRegNo: string;
  targetRegNo: string;
  action: UndoSwipeActionType;
  profile?: any;
  timestamp: number;
}

export const DEFAULT_DISCOVERY_FILTERS: DiscoveryFilters = {
  ageMin: null,
  ageMax: null,
  heightMin: null,
  heightMax: null,
  city: "",
  nativeLocation: "",
  workLocation: "",
  workCountry: "",
  caste: "",
  education: "",
  maritalStatus: "",
  diet: "",
  verifiedOnly: false,
  shortlistedOnly: false,
};

export const MAX_UNDO_STACK = 20;

export interface StoreState {
  // Legacy top-bar user cache (preserved for backward compatibility)
  profileImage: string;
  firstName: string;
  setprofileImage: (data: string) => void;
  setFirstName: (data: string) => void;

  // Discovery & swipe persistence keyed per registration_no
  passedIdsByUser: Record<string, string[]>;
  shortlistedIdsByUser: Record<string, string[]>;
  seenShortlistCountByUser: Record<string, number>;
  undoStack: UndoSwipeEntry[];
  discoveryFilters: DiscoveryFilters;
  discoveryViewMode: DiscoveryViewMode;

  markPassed: (userRegNo: string, targetRegNo: string) => void;
  unmarkPassed: (userRegNo: string, targetRegNo: string) => void;
  clearPassed: (userRegNo: string) => void;

  toggleShortlist: (userRegNo: string, targetRegNo: string) => boolean;
  setShortlisted: (userRegNo: string, targetRegNo: string, active: boolean) => void;
  markSavedSeen: (userRegNo: string) => void;

  pushUndo: (entry: Omit<UndoSwipeEntry, "timestamp"> & { timestamp?: number }) => void;
  popUndo: (userRegNo?: string) => UndoSwipeEntry | null;
  clearUndoStack: (userRegNo?: string) => void;

  setDiscoveryFilters: (partial: Partial<DiscoveryFilters>) => void;
  resetDiscoveryFilters: () => void;
  setDiscoveryViewMode: (mode: DiscoveryViewMode) => void;
}

const memoryFallbackMap = new Map<string, string>();

const safeLocalStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage.getItem(name);
      }
    } catch {
      // Ignore storage access restrictions
    }
    return memoryFallbackMap.get(name) ?? null;
  },
  setItem: (name: string, value: string): void => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Ignore quota / restriction errors
    }
    memoryFallbackMap.set(name, value);
  },
  removeItem: (name: string): void => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // Ignore
    }
    memoryFallbackMap.delete(name);
  },
};

const normalizeRegKey = (regNo?: string): string => String(regNo || "").trim();

export const countActiveDiscoveryFilters = (
  filters?: Partial<DiscoveryFilters> | null
): number => {
  if (!filters) return 0;
  let count = 0;
  if ((filters.ageMin ?? null) !== null || (filters.ageMax ?? null) !== null) count += 1;
  if ((filters.heightMin ?? null) !== null || (filters.heightMax ?? null) !== null) count += 1;
  if (String(filters.city || "").trim()) count += 1;
  if (String(filters.nativeLocation || "").trim()) count += 1;
  if (String(filters.workLocation || "").trim()) count += 1;
  if (String(filters.workCountry || "").trim()) count += 1;
  if (String(filters.caste || "").trim()) count += 1;
  if (String(filters.education || "").trim()) count += 1;
  if (String(filters.maritalStatus || "").trim()) count += 1;
  if (String(filters.diet || "").trim()) count += 1;
  if (filters.verifiedOnly) count += 1;
  if (filters.shortlistedOnly) count += 1;
  return count;
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      profileImage: "",
      firstName: "",
      setprofileImage: (data: string) => set({ profileImage: data }),
      setFirstName: (data: string) => set({ firstName: data }),

      passedIdsByUser: {},
      shortlistedIdsByUser: {},
      seenShortlistCountByUser: {},
      undoStack: [],
      discoveryFilters: { ...DEFAULT_DISCOVERY_FILTERS },
      discoveryViewMode: "deck",

      markPassed: (userRegNo: string, targetRegNo: string) => {
        const userKey = normalizeRegKey(userRegNo);
        const targetKey = normalizeRegKey(targetRegNo);
        if (!userKey || !targetKey) return;

        set((state) => {
          const existing = state.passedIdsByUser[userKey] || [];
          if (existing.includes(targetKey)) return state;
          return {
            passedIdsByUser: {
              ...state.passedIdsByUser,
              [userKey]: [...existing, targetKey],
            },
          };
        });
      },

      unmarkPassed: (userRegNo: string, targetRegNo: string) => {
        const userKey = normalizeRegKey(userRegNo);
        const targetKey = normalizeRegKey(targetRegNo);
        if (!userKey || !targetKey) return;

        set((state) => {
          const existing = state.passedIdsByUser[userKey] || [];
          if (!existing.includes(targetKey)) return state;
          return {
            passedIdsByUser: {
              ...state.passedIdsByUser,
              [userKey]: existing.filter((id) => id !== targetKey),
            },
          };
        });
      },

      clearPassed: (userRegNo: string) => {
        const userKey = normalizeRegKey(userRegNo);
        if (!userKey) return;
        set((state) => {
          const next = { ...state.passedIdsByUser };
          delete next[userKey];
          return {
            passedIdsByUser: next,
            undoStack: state.undoStack.filter(
              (entry) => !(entry.userRegNo === userKey && entry.action === "pass")
            ),
          };
        });
      },

      toggleShortlist: (userRegNo: string, targetRegNo: string) => {
        const userKey = normalizeRegKey(userRegNo);
        const targetKey = normalizeRegKey(targetRegNo);
        if (!userKey || !targetKey) return false;

        const existing = get().shortlistedIdsByUser[userKey] || [];
        const isAlreadyShortlisted = existing.includes(targetKey);
        const nextActive = !isAlreadyShortlisted;

        set((state) => {
          const current = state.shortlistedIdsByUser[userKey] || [];
          const nextList = nextActive
            ? current.includes(targetKey)
              ? current
              : [...current, targetKey]
            : current.filter((id) => id !== targetKey);
          const prevSeen = state.seenShortlistCountByUser[userKey] ?? 0;
          return {
            shortlistedIdsByUser: {
              ...state.shortlistedIdsByUser,
              [userKey]: nextList,
            },
            seenShortlistCountByUser: {
              ...state.seenShortlistCountByUser,
              [userKey]: Math.min(prevSeen, nextList.length),
            },
          };
        });

        return nextActive;
      },

      setShortlisted: (userRegNo: string, targetRegNo: string, active: boolean) => {
        const userKey = normalizeRegKey(userRegNo);
        const targetKey = normalizeRegKey(targetRegNo);
        if (!userKey || !targetKey) return;

        set((state) => {
          const current = state.shortlistedIdsByUser[userKey] || [];
          const nextList = active
            ? current.includes(targetKey)
              ? current
              : [...current, targetKey]
            : current.filter((id) => id !== targetKey);
          const prevSeen = state.seenShortlistCountByUser[userKey] ?? 0;
          return {
            shortlistedIdsByUser: {
              ...state.shortlistedIdsByUser,
              [userKey]: nextList,
            },
            seenShortlistCountByUser: {
              ...state.seenShortlistCountByUser,
              [userKey]: Math.min(prevSeen, nextList.length),
            },
          };
        });
      },

      markSavedSeen: (userRegNo: string) => {
        const userKey = normalizeRegKey(userRegNo);
        if (!userKey) return;
        set((state) => {
          const count = (state.shortlistedIdsByUser[userKey] || []).length;
          if (state.seenShortlistCountByUser[userKey] === count) return state;
          return {
            seenShortlistCountByUser: {
              ...state.seenShortlistCountByUser,
              [userKey]: count,
            },
          };
        });
      },

      pushUndo: (entry) => {
        const userKey = normalizeRegKey(entry.userRegNo);
        const targetKey = normalizeRegKey(entry.targetRegNo);
        if (!userKey || !targetKey) return;

        const normalizedEntry: UndoSwipeEntry = {
          userRegNo: userKey,
          targetRegNo: targetKey,
          action: entry.action,
          profile: entry.profile,
          timestamp: entry.timestamp ?? Date.now(),
        };

        set((state) => {
          const nextStack = [...state.undoStack, normalizedEntry];
          return {
            undoStack: nextStack.slice(-MAX_UNDO_STACK),
          };
        });
      },

      popUndo: (userRegNo?: string) => {
        const state = get();
        const userKey = normalizeRegKey(userRegNo);
        let matchIndex = -1;

        for (let i = state.undoStack.length - 1; i >= 0; i--) {
          if (!userKey || state.undoStack[i].userRegNo === userKey) {
            matchIndex = i;
            break;
          }
        }

        if (matchIndex === -1) return null;

        const popped = state.undoStack[matchIndex];
        set({
          undoStack: [
            ...state.undoStack.slice(0, matchIndex),
            ...state.undoStack.slice(matchIndex + 1),
          ],
        });
        return popped;
      },

      clearUndoStack: (userRegNo?: string) => {
        const userKey = normalizeRegKey(userRegNo);
        if (!userKey) {
          set({ undoStack: [] });
          return;
        }
        set((state) => ({
          undoStack: state.undoStack.filter((entry) => entry.userRegNo !== userKey),
        }));
      },

      setDiscoveryFilters: (partial: Partial<DiscoveryFilters>) => {
        set((state) => ({
          discoveryFilters: {
            ...state.discoveryFilters,
            ...partial,
          },
        }));
      },

      resetDiscoveryFilters: () => {
        set({ discoveryFilters: { ...DEFAULT_DISCOVERY_FILTERS } });
      },

      setDiscoveryViewMode: (mode: DiscoveryViewMode) => {
        set({ discoveryViewMode: mode });
      },
    }),
    {
      name: "girija-kalyana-discovery-store",
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        passedIdsByUser: state.passedIdsByUser,
        shortlistedIdsByUser: state.shortlistedIdsByUser,
        seenShortlistCountByUser: state.seenShortlistCountByUser,
        undoStack: state.undoStack,
        discoveryFilters: state.discoveryFilters,
        discoveryViewMode: state.discoveryViewMode,
      }),
      merge: (persistedState: any, currentState: StoreState): StoreState => {
        const safePersisted =
          persistedState && typeof persistedState === "object" ? persistedState : {};
        return {
          ...currentState,
          ...safePersisted,
          passedIdsByUser:
            safePersisted.passedIdsByUser && typeof safePersisted.passedIdsByUser === "object"
              ? safePersisted.passedIdsByUser
              : currentState.passedIdsByUser,
          shortlistedIdsByUser:
            safePersisted.shortlistedIdsByUser &&
            typeof safePersisted.shortlistedIdsByUser === "object"
              ? safePersisted.shortlistedIdsByUser
              : currentState.shortlistedIdsByUser,
          seenShortlistCountByUser:
            safePersisted.seenShortlistCountByUser &&
            typeof safePersisted.seenShortlistCountByUser === "object"
              ? safePersisted.seenShortlistCountByUser
              : currentState.seenShortlistCountByUser,
          undoStack: Array.isArray(safePersisted.undoStack)
            ? safePersisted.undoStack.slice(-MAX_UNDO_STACK)
            : currentState.undoStack,
          discoveryFilters: {
            ...DEFAULT_DISCOVERY_FILTERS,
            ...(safePersisted.discoveryFilters &&
            typeof safePersisted.discoveryFilters === "object"
              ? safePersisted.discoveryFilters
              : {}),
          },
          discoveryViewMode:
            safePersisted.discoveryViewMode === "grid" ? "grid" : currentState.discoveryViewMode,
        };
      },
    }
  )
);

export default useStore;
