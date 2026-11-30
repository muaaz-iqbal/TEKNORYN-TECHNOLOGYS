"use client";
import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Pause, Play, Accessibility } from "lucide-react";
const query = "(prefers-reduced-motion: reduce)";
function subscribe(callback: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const snapshot = () => window.matchMedia(query).matches;
const serverSnapshot = () => false;
const MotionContext = createContext<{
  paused: boolean;
  reduced: boolean;
  toggle: () => void;
} | null>(null);
export function MotionExperience({ children }: { children: ReactNode }) {
  const [userPaused, setUserPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const paused = userPaused || reduced;
  return (
    <MotionContext.Provider
      value={{
        paused,
        reduced,
        toggle: () => setUserPaused((value) => !value),
      }}
    >
      <div
        className="experience-shell"
        data-motion={paused ? "paused" : "playing"}
      >
        {children}
      </div>
    </MotionContext.Provider>
  );
}
export function MotionToggle({ scope }: { scope?: "page" }) {
  const motion = useContext(MotionContext);
  if (!motion) return null;
  const Icon = motion.reduced ? Accessibility : motion.paused ? Play : Pause;
  return (
    <button
      className="motion-toggle"
      type="button"
      onClick={motion.toggle}
      disabled={motion.reduced}
      aria-pressed={motion.paused}
      aria-label={
        (scope ? "Page motion: " : "") +
        (motion.reduced
          ? "Decorative animations disabled by your reduced-motion preference"
          : motion.paused
            ? "Play decorative animations"
            : "Pause decorative animations")
      }
    >
      <Icon size={12} />
      {motion.reduced
        ? "Reduced motion on"
        : motion.paused
          ? "Play motion"
          : "Pause motion"}
    </button>
  );
}
