import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const LINES = [
  "📦 Expertise automatisme industriel",
  "🖥️ Supervision SCADA & vision industrielle",
  "🌐 Interfaces Homme-Machine modernes",
  "🔗 Réseaux industriels & communication",
  "⚙️ Mise en service & dépannage machines",
];

const LINE_INTERVAL_MS = 1000;
const POST_LINES_PAUSE_MS = 1200;
const PROGRESS_LEAD_MS = 200;
const TOTAL_LOADING_MS = LINES.length * LINE_INTERVAL_MS + POST_LINES_PAUSE_MS;
const PROGRESS_DURATION_MS = TOTAL_LOADING_MS - PROGRESS_LEAD_MS;
const PROGRESS_TICK_MS = 100;
const DONE_DISPLAY_MS = 2500;
const FADE_DURATION_MS = 400;
const COLLAPSE_DURATION_MS = 500;

type TerminalPhase = "loading" | "done" | "fading" | "collapsing" | "closed";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function Terminal() {
  const framerReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(framerReducedMotion) || prefersReducedMotion();
  const reduceMotionRef = useRef(shouldReduceMotion);
  reduceMotionRef.current = shouldReduceMotion;

  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [phase, setPhase] = useState<TerminalPhase>("loading");
  const [progress, setProgress] = useState<number>(() =>
    shouldReduceMotion ? 100 : 0
  );
  const progressLabelId = useId();

  useEffect(() => {
    let isCancelled = false;
    let lineCount = 0;
    let elapsedProgressMs = 0;
    const intervals = new Set<ReturnType<typeof setInterval>>();
    const timeouts = new Set<ReturnType<typeof setTimeout>>();

    const stopInterval = (id: ReturnType<typeof setInterval>) => {
      clearInterval(id);
      intervals.delete(id);
    };

    const startInterval = (callback: () => void, delay: number) => {
      const id = setInterval(() => {
        if (isCancelled) {
          stopInterval(id);
          return;
        }
        callback();
      }, delay);
      intervals.add(id);
      return id;
    };

    const scheduleTimeout = (callback: () => void, delay: number) => {
      const id = setTimeout(() => {
        timeouts.delete(id);
        if (isCancelled) return;
        callback();
      }, delay);
      timeouts.add(id);
      return id;
    };

    setDisplayedLines([]);
    setPhase("loading");
    setProgress(reduceMotionRef.current ? 100 : 0);

    if (!reduceMotionRef.current) {
      const progressIntervalId = startInterval(() => {
        elapsedProgressMs += PROGRESS_TICK_MS;
        const nextProgress = Math.min(
          100,
          Math.round((elapsedProgressMs / PROGRESS_DURATION_MS) * 100)
        );
        setProgress(nextProgress);

        if (elapsedProgressMs >= PROGRESS_DURATION_MS) {
          stopInterval(progressIntervalId);
        }
      }, PROGRESS_TICK_MS);

      // Atteindre 100 % juste avant le passage à l'état terminé
      scheduleTimeout(() => {
        stopInterval(progressIntervalId);
        setProgress(100);
      }, PROGRESS_DURATION_MS);
    }

    const lineIntervalId = startInterval(() => {
      lineCount += 1;
      setDisplayedLines(LINES.slice(0, lineCount));

      if (lineCount < LINES.length) {
        return;
      }

      stopInterval(lineIntervalId);

      // Pause confortable après la 5e ligne avant l'état terminé
      scheduleTimeout(() => {
        setProgress(100);
        setPhase("done");

        // Laisser le message de fin visible ~2,5 s avant de débuter la fermeture
        scheduleTimeout(() => {
          if (reduceMotionRef.current) {
            setPhase("closed");
            return;
          }

          // Phase 1 : fondu visuel sans modifier la hauteur ni la marge
          setPhase("fading");

          // Phase 2 : repli vertical fluide avant retrait complet du DOM
          scheduleTimeout(() => {
            setPhase("collapsing");

            scheduleTimeout(() => {
              setPhase("closed");
            }, COLLAPSE_DURATION_MS);
          }, FADE_DURATION_MS);
        }, DONE_DISPLAY_MS);
      }, POST_LINES_PAUSE_MS);
    }, LINE_INTERVAL_MS);

    return () => {
      isCancelled = true;
      intervals.forEach((id) => clearInterval(id));
      intervals.clear();
      timeouts.forEach((id) => clearTimeout(id));
      timeouts.clear();
    };
  }, []);

  if (phase === "closed") {
    return null;
  }

  const isLoading = phase === "loading";
  const isDoneOrClosing = !isLoading;
  const isFading = phase === "fading";
  const isCollapsing = phase === "collapsing";
  const isHidden = isFading || isCollapsing;
  const displayedProgress = shouldReduceMotion || !isLoading ? 100 : progress;
  const progressLabel = isLoading
    ? "Chargement des modules..."
    : "Modules chargés";

  const transitionTimingClass = shouldReduceMotion
    ? "duration-0"
    : isFading
      ? "duration-[400ms] ease-out"
      : "duration-500 ease-in-out";

  const panelStateClass = isCollapsing
    ? "grid-rows-[0fr] opacity-0 mb-0 pointer-events-none select-none"
    : isFading
      ? "grid-rows-[1fr] opacity-0 mb-8 sm:mb-10 pointer-events-none select-none"
      : "grid-rows-[1fr] opacity-100 mb-8 sm:mb-10";

  return (
    <div
      data-testid="terminal-panel"
      aria-hidden={isHidden}
      className={`w-full max-w-2xl mx-auto grid transition-[grid-template-rows,opacity,margin] ${transitionTimingClass} ${panelStateClass}`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 shadow-lg overflow-hidden">
          <div className="font-mono text-green-400 text-sm space-y-1 min-h-[160px]">
            {displayedLines.map((line) => (
              <div
                key={line}
                className={shouldReduceMotion ? "" : "animate-terminal-line"}
              >
                {line}
              </div>
            ))}

            {isDoneOrClosing && (
              <div
                role="status"
                className={`text-yellow-400 mt-4 ${shouldReduceMotion ? "" : "animate-pulse"}`}
              >
                ✅ Chargement terminé — Prêt à démarrer.
              </div>
            )}
          </div>

          <div className="mt-4">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={displayedProgress}
              aria-labelledby={progressLabelId}
              className="w-full bg-gray-800 h-2 rounded overflow-hidden"
            >
              <div
                className={`bg-yellow-400 h-full ${
                  shouldReduceMotion ? "w-full" : "animate-terminal-progress"
                }`}
                style={
                  shouldReduceMotion
                    ? undefined
                    : { animationDuration: `${PROGRESS_DURATION_MS}ms` }
                }
              />
            </div>
            <div
              id={progressLabelId}
              className="text-gray-400 text-xs mt-1 font-mono text-center"
            >
              {progressLabel}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
