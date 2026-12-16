import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const LINES = [
  "📦 Expertise automatisme industriel",
  "🖥️ Supervision SCADA & vision industrielle",
  "🌐 Interfaces Homme-Machine modernes",
  "🔗 Réseaux industriels & communication",
  "⚙️ Mise en service & dépannage machines",
];

const LINE_INTERVAL_MS = 700;
const DONE_DISPLAY_MS = 2000;
const CLOSE_ANIMATION_MS = 500;

type TerminalPhase = "loading" | "done" | "closing" | "closed";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function Terminal() {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [phase, setPhase] = useState<TerminalPhase>("loading");

  const framerReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(framerReducedMotion) || prefersReducedMotion();
  const reduceMotionRef = useRef(shouldReduceMotion);
  reduceMotionRef.current = shouldReduceMotion;

  useEffect(() => {
    let isCancelled = false;
    let lineIndex = 0;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    setDisplayedLines([]);
    setPhase("loading");

    const interval = setInterval(() => {
      if (isCancelled) {
        clearInterval(interval);
        return;
      }

      if (lineIndex < LINES.length) {
        const nextCount = lineIndex + 1;
        lineIndex = nextCount;
        setDisplayedLines(LINES.slice(0, nextCount));
        return;
      }

      clearInterval(interval);
      setPhase("done");

      // Laisser le message de fin visible ~2s avant de refermer le panneau
      const doneTimeout = setTimeout(() => {
        if (isCancelled) return;

        if (reduceMotionRef.current) {
          setPhase("closed");
          return;
        }

        setPhase("closing");

        const closeTimeout = setTimeout(() => {
          if (isCancelled) return;
          setPhase("closed");
        }, CLOSE_ANIMATION_MS);
        timeouts.push(closeTimeout);
      }, DONE_DISPLAY_MS);
      timeouts.push(doneTimeout);
    }, LINE_INTERVAL_MS);

    return () => {
      isCancelled = true;
      clearInterval(interval);
      timeouts.forEach((timeoutId) => clearTimeout(timeoutId));
    };
  }, []);

  if (phase === "closed") {
    return null;
  }

  const isDoneOrClosing = phase === "done" || phase === "closing";
  const isClosing = phase === "closing";

  return (
    <div
      data-testid="terminal-panel"
      aria-hidden={isClosing}
      className={`w-full max-w-2xl mx-auto grid transition-[grid-template-rows,opacity,margin] ${
        shouldReduceMotion ? "duration-0" : "duration-500 ease-in-out"
      } ${
        isClosing
          ? "grid-rows-[0fr] opacity-0 mb-0 pointer-events-none select-none"
          : "grid-rows-[1fr] opacity-100 mb-8 sm:mb-10"
      }`}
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
            <div className="w-full bg-gray-800 h-2 rounded overflow-hidden">
              <div
                className={`bg-yellow-400 h-full ${
                  shouldReduceMotion ? "w-full" : "animate-terminal-progress"
                }`}
                style={
                  shouldReduceMotion
                    ? undefined
                    : { animationDuration: `${LINES.length * 0.7}s` }
                }
              />
            </div>
            <div className="text-gray-400 text-xs mt-1 font-mono text-center">
              Chargement des modules...
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
