import { create } from "zustand";

export type Focus = "overview" | "day" | "earth" | "night" | "farmer";

export interface ViewConfig {
  pos: [number, number, number];
  target: [number, number, number];
}

/** Cinematic camera viewpoints for each focus state. */
export const VIEWS: Record<Focus, ViewConfig> = {
  overview: { pos: [0, 8, 30], target: [0, 2.5, 0] },
  earth: { pos: [0, 4.5, 13], target: [0, 3.5, 0] },
  day: { pos: [-13, 6, 17], target: [-9, 1.2, 0] },
  night: { pos: [13, 6, 17], target: [9, 1.2, 0] },
  farmer: { pos: [-8.8, 2.0, 4.8], target: [-9.0, 0.95, -1.1] },
};

interface SceneState {
  focus: Focus;
  info: Focus | null;
  setFocus: (f: Focus) => void;
  setInfo: (i: Focus | null) => void;
}

export const useStore = create<SceneState>((set) => ({
  focus: "overview",
  info: null,
  setFocus: (focus) =>
    set({ focus, info: focus === "overview" ? null : focus }),
  setInfo: (info) => set({ info }),
}));
