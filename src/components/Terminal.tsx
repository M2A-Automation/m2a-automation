import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const LINES = [
  "📦 Expertise automatisme industriel",
  "🖥️ Supervision SCADA & vision industrielle",
  "🌐 Interfaces Homme-Machine modernes",
  "🔗 Réseaux industriels & communication",
  "⚙️ Mise en service & dépannage machines",
];

export default function Terminal() {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [loadingDone, setLoadingDone] = useState(false);
  const [hideProgress, setHideProgress] = useState(false);

  useEffect(() => {
    let lineIndex = 0;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    setDisplayedLines([]);
    setLoadingDone(false);
    setHideProgress(false);

    const interval = setInterval(() => {
      if (lineIndex < LINES.length) {
        const nextCount = lineIndex + 1;
        lineIndex = nextCount;
        setDisplayedLines(LINES.slice(0, nextCount));
      } else {
        clearInterval(interval);
        setLoadingDone(true);

        // Masquer la progress bar après 3s tout en conservant sa hauteur réservée
        const progressTimeout = setTimeout(() => {
          setHideProgress(true);
        }, 3000);
        timeouts.push(progressTimeout);
      }
    }, 700);

    return () => {
      clearInterval(interval);
      timeouts.forEach((timeoutId) => clearTimeout(timeoutId));
    };
  }, []);

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-2xl mx-auto p-4 shadow-lg overflow-hidden">
      <div className="font-mono text-green-400 text-sm space-y-1 min-h-[160px]">
        {displayedLines.map((line) => (
          <motion.div
            key={line}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {line}
          </motion.div>
        ))}

        {loadingDone && (
          <div className={`text-yellow-400 mt-4 ${hideProgress ? "" : "animate-pulse"}`}>
            ✅ Chargement terminé — Prêt à démarrer.
          </div>
        )}
      </div>

      <div
        className={`mt-4 transition-opacity duration-500 ${
          hideProgress ? "opacity-0 pointer-events-none select-none" : "opacity-100"
        }`}
        aria-hidden={hideProgress}
      >
        <div className="w-full bg-gray-800 h-2 rounded overflow-hidden">
          <motion.div
            className="bg-yellow-400 h-full"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: LINES.length * 0.7 }}
          />
        </div>
        <div className="text-gray-400 text-xs mt-1 font-mono text-center">
          Chargement des modules...
        </div>
      </div>
    </div>
  );
}
