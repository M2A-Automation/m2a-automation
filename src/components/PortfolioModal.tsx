import { useEffect, useRef } from 'react';
import { CheckCircle2, Cpu, Layers, Target, X } from 'lucide-react';
import { PORTFOLIO_FALLBACK_IMAGE, type PortfolioProject } from '@/data/portfolio';
import SafeImage from './SafeImage';

export interface PortfolioModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  triggerElement?: HTMLElement | null;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true'
  );
};

/**
 * Modale accessible présentant le détail technique complet d'une réalisation du portfolio.
 */
const PortfolioModal = ({ project, onClose, triggerElement }: PortfolioModalProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) {
      return;
    }

    const previousFocusedElement =
      triggerElement ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const previousBodyOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusableElements = getFocusableElements(dialogRef.current);
      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if (!dialogRef.current.contains(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? lastElement : firstElement).focus();
        return;
      }

      if (event.shiftKey && (activeElement === firstElement || activeElement === dialogRef.current)) {
        event.preventDefault();
        lastElement.focus();
        return;
      }

      if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;

      if (previousFocusedElement && document.contains(previousFocusedElement)) {
        previousFocusedElement.focus();
      }
    };
  }, [project, onClose, triggerElement]);

  if (!project) {
    return null;
  }

  const ProjectIcon = project.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      data-testid="portfolio-modal-backdrop"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-modal-title"
        aria-describedby="portfolio-modal-description"
        tabIndex={-1}
        className="relative w-full max-w-3xl bg-gray-900 border border-yellow-500/40 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden max-h-[90vh] flex flex-col focus:outline-none"
      >
        {/* En-tête de la modale */}
        <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-800 bg-gray-950/60">
          <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-11 h-11 bg-yellow-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <ProjectIcon className="w-6 h-6 text-black" aria-hidden="true" />
            </div>
            <h3
              id="portfolio-modal-title"
              className="text-lg sm:text-xl md:text-2xl font-orbitron font-bold text-white break-words leading-snug"
            >
              {project.title}
            </h3>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de détails"
            className="flex-shrink-0 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Contenu défilant */}
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 overflow-y-auto">
          <div className="relative overflow-hidden rounded-xl border border-gray-800 bg-gray-950">
            <SafeImage
              src={project.image}
              fallbackSrc={PORTFOLIO_FALLBACK_IMAGE}
              alt={project.imageAlt}
              className="w-full h-56 object-cover"
            />
          </div>

          <p id="portfolio-modal-description" className="text-gray-300 leading-relaxed">
            {project.description}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="bg-gray-800/70 border border-gray-700 rounded-xl p-5">
              <div className="flex items-center gap-2 text-yellow-500 font-orbitron font-semibold text-sm uppercase tracking-wider mb-2">
                <Target className="w-4 h-4" aria-hidden="true" />
                <h4>Contexte industriel</h4>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">{project.industrialContext}</p>
            </section>

            <section className="bg-gray-800/70 border border-gray-700 rounded-xl p-5">
              <div className="flex items-center gap-2 text-yellow-500 font-orbitron font-semibold text-sm uppercase tracking-wider mb-2">
                <Layers className="w-4 h-4" aria-hidden="true" />
                <h4>Solution déployée</h4>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">{project.deployedSolution}</p>
            </section>
          </div>

          <section className="bg-gray-800/70 border border-gray-700 rounded-xl p-5">
            <div className="flex items-center gap-2 text-yellow-500 font-orbitron font-semibold text-sm uppercase tracking-wider mb-3">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <h4>Bénéfices</h4>
            </div>
            <ul className="space-y-2">
              {project.benefits.map((benefit) => (
                <li
                  key={`${project.id}-${benefit}`}
                  className="flex items-start gap-3 text-gray-300 text-sm"
                >
                  <span
                    className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-2 text-yellow-500 font-orbitron font-semibold text-sm uppercase tracking-wider mb-3">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              <h4>Technologies associées</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 bg-gray-800 text-gray-200 text-sm rounded-full border border-yellow-500/30"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Pied de modale */}
        <div className="flex justify-end px-4 sm:px-6 py-4 border-t border-gray-800 bg-gray-950/60">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-900"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default PortfolioModal;
