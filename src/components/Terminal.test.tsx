import { StrictMode } from 'react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Terminal from '@/components/Terminal';

const EXPECTED_LINES = [
  '📦 Expertise automatisme industriel',
  '🖥️ Supervision SCADA & vision industrielle',
  '🌐 Interfaces Homme-Machine modernes',
  '🔗 Réseaux industriels & communication',
  '⚙️ Mise en service & dépannage machines',
];

const LINE_INTERVAL_MS = 1000;
const POST_LINES_PAUSE_MS = 1200;
const PROGRESS_LEAD_MS = 200;
const TOTAL_LOADING_MS = EXPECTED_LINES.length * LINE_INTERVAL_MS + POST_LINES_PAUSE_MS; // 6200 ms
const PROGRESS_DURATION_MS = TOTAL_LOADING_MS - PROGRESS_LEAD_MS; // 6000 ms
const DONE_DISPLAY_MS = 2500;
const FADE_DURATION_MS = 400;
const COLLAPSE_DURATION_MS = 500;

describe('Terminal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('affiche les lignes à une cadence de 1000 ms sans apparition prématurée à 700 ms puis marque une pause après la 5e ligne', () => {
    render(<Terminal />);

    for (const line of EXPECTED_LINES) {
      expect(screen.queryByText(line)).not.toBeInTheDocument();
    }

    const progressBar = screen.getByRole('progressbar', {
      name: 'Chargement des modules...',
    });
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    expect(progressBar).toHaveAttribute('aria-valuenow', '0');

    // Aucune apparition prématurée à 700 ms
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByText(EXPECTED_LINES[0])).not.toBeInTheDocument();

    // Apparition de la 1re ligne à 1000 ms
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText(EXPECTED_LINES[0])).toBeInTheDocument();
    expect(screen.queryByText(EXPECTED_LINES[1])).not.toBeInTheDocument();

    // Apparition des 4 lignes suivantes toutes les 1000 ms
    for (let index = 1; index < EXPECTED_LINES.length; index++) {
      act(() => {
        vi.advanceTimersByTime(LINE_INTERVAL_MS);
      });

      for (let i = 0; i <= index; i++) {
        expect(screen.getByText(EXPECTED_LINES[i])).toBeInTheDocument();
      }
      for (let i = index + 1; i < EXPECTED_LINES.length; i++) {
        expect(screen.queryByText(EXPECTED_LINES[i])).not.toBeInTheDocument();
      }
    }

    // Pause après la 5e ligne : le message final n'est pas encore affiché à 5000 ms
    expect(
      screen.queryByText('✅ Chargement terminé — Prêt à démarrer.')
    ).not.toBeInTheDocument();
    expect(Number(progressBar.getAttribute('aria-valuenow'))).toBeLessThan(100);
  });

  it('synchronise la barre de progression à 100 % juste avant le message de fin et met à jour le libellé', () => {
    render(<Terminal />);

    const progressBar = screen.getByRole('progressbar', {
      name: 'Chargement des modules...',
    });
    const progressFill = progressBar.firstElementChild as HTMLElement;
    expect(progressFill).toHaveClass('animate-terminal-progress');
    expect(progressFill).toHaveStyle({
      animationDuration: `${PROGRESS_DURATION_MS}ms`,
    });

    act(() => {
      vi.advanceTimersByTime(PROGRESS_DURATION_MS / 2);
    });
    expect(progressBar).toHaveAttribute('aria-valuenow', '50');

    // À 6000 ms (200 ms avant la fin), la barre atteint 100 % mais le message de fin attend encore
    act(() => {
      vi.advanceTimersByTime(PROGRESS_DURATION_MS / 2);
    });
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
    expect(
      screen.queryByText('✅ Chargement terminé — Prêt à démarrer.')
    ).not.toBeInTheDocument();
    expect(screen.getByText('Chargement des modules...')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(PROGRESS_LEAD_MS - 1);
    });
    expect(
      screen.queryByText('✅ Chargement terminé — Prêt à démarrer.')
    ).not.toBeInTheDocument();

    // À 6200 ms, passage à l'état terminé et mise à jour du libellé
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Chargement des modules...')
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', { name: 'Modules chargés' })
    ).toHaveAttribute('aria-valuenow', '100');
  });

  it('affiche le message de fin ~2,5 s puis ferme en deux temps (fondu puis repli) avant retrait du DOM', () => {
    render(<Terminal />);

    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS);
    });

    const panel = screen.getByTestId('terminal-panel');
    expect(panel).toHaveAttribute('aria-hidden', 'false');
    expect(panel).toHaveClass('opacity-100', 'grid-rows-[1fr]', 'mb-8', 'sm:mb-10');
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    // Le message reste visible pendant ~2,5 s avant la phase de fondu
    act(() => {
      vi.advanceTimersByTime(DONE_DISPLAY_MS - 1);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('opacity-100', 'grid-rows-[1fr]');
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    // Phase 1 : fondu visuel sans variation de hauteur ni de marge
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('terminal-panel')).toHaveClass(
      'opacity-0',
      'grid-rows-[1fr]',
      'mb-8',
      'sm:mb-10',
      'pointer-events-none'
    );
    expect(screen.getByTestId('terminal-panel')).not.toHaveClass('grid-rows-[0fr]', 'mb-0');

    act(() => {
      vi.advanceTimersByTime(FADE_DURATION_MS - 1);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('grid-rows-[1fr]', 'mb-8');

    // Phase 2 : repli vertical progressif de l'espace et de la marge
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('terminal-panel')).toHaveClass(
      'opacity-0',
      'grid-rows-[0fr]',
      'mb-0',
      'pointer-events-none'
    );

    act(() => {
      vi.advanceTimersByTime(COLLAPSE_DURATION_MS - 1);
    });
    expect(screen.getByTestId('terminal-panel')).toBeInTheDocument();

    // Fin du repli : démontage complet du DOM
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.queryByTestId('terminal-panel')).not.toBeInTheDocument();
    expect(screen.queryByText('Modules chargés')).not.toBeInTheDocument();
    expect(
      screen.queryByText('✅ Chargement terminé — Prêt à démarrer.')
    ).not.toBeInTheDocument();
    for (const line of EXPECTED_LINES) {
      expect(screen.queryByText(line)).not.toBeInTheDocument();
    }
    expect(vi.getTimerCount()).toBe(0);
  });

  it('respecte prefers-reduced-motion (barre directe à 100 %, sans animations CSS et fermeture directe)', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    }));

    render(<Terminal />);

    const progressBar = screen.getByRole('progressbar', {
      name: 'Chargement des modules...',
    });
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
    const progressFill = progressBar.firstElementChild as HTMLElement;
    expect(progressFill).toHaveClass('w-full');
    expect(progressFill).not.toHaveClass('animate-terminal-progress');

    act(() => {
      vi.advanceTimersByTime(LINE_INTERVAL_MS);
    });
    expect(screen.getByText(EXPECTED_LINES[0])).not.toHaveClass('animate-terminal-line');

    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS - LINE_INTERVAL_MS);
    });

    const doneMessage = screen.getByText('✅ Chargement terminé — Prêt à démarrer.');
    expect(doneMessage).toBeInTheDocument();
    expect(doneMessage).not.toHaveClass('animate-pulse');
    expect(
      screen.getByRole('progressbar', { name: 'Modules chargés' })
    ).toHaveAttribute('aria-valuenow', '100');

    // Fermeture directe sans phases fading / collapsing après DONE_DISPLAY_MS
    act(() => {
      vi.advanceTimersByTime(DONE_DISPLAY_MS);
    });

    expect(screen.queryByTestId('terminal-panel')).not.toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('nettoie tous les timers sans effet résiduel après démontage à chaque sous-phase', () => {
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');

    // Démontage pendant l'affichage progressif
    const { unmount: unmountEarly } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountEarly();
    expect(clearIntervalSpy).toHaveBeenCalled();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    // Démontage pendant la pause post-5e ligne (avant 100 %)
    clearTimeoutSpy.mockClear();
    const { unmount: unmountPostLines } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(5500);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountPostLines();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    // Démontage entre 100 % et le passage à l'état terminé
    clearTimeoutSpy.mockClear();
    const { unmount: unmountAfterProgress } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(PROGRESS_DURATION_MS + 100);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountAfterProgress();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    // Démontage pendant l'état terminé (~2,5 s)
    clearTimeoutSpy.mockClear();
    const { unmount: unmountAfterDone } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountAfterDone();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    // Démontage pendant la phase de fondu ("fading")
    clearTimeoutSpy.mockClear();
    const { unmount: unmountDuringFading } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS + DONE_DISPLAY_MS);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('opacity-0', 'grid-rows-[1fr]');
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountDuringFading();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    // Démontage pendant la phase de repli ("collapsing")
    clearTimeoutSpy.mockClear();
    const { unmount: unmountDuringCollapsing } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS + DONE_DISPLAY_MS + FADE_DURATION_MS);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('grid-rows-[0fr]', 'mb-0');
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountDuringCollapsing();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(10000);
    });
  });

  it('exécute le cycle complet et nettoie les timers correctement en React StrictMode', () => {
    const { unmount } = render(
      <StrictMode>
        <Terminal />
      </StrictMode>
    );

    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS);
    });
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(DONE_DISPLAY_MS);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('opacity-0', 'grid-rows-[1fr]');

    act(() => {
      vi.advanceTimersByTime(FADE_DURATION_MS);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('grid-rows-[0fr]', 'mb-0');

    act(() => {
      vi.advanceTimersByTime(COLLAPSE_DURATION_MS);
    });
    expect(screen.queryByTestId('terminal-panel')).not.toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);

    unmount();
    expect(vi.getTimerCount()).toBe(0);

    // Vérifie aussi un démontage anticipé sous StrictMode pendant la pause post-lignes
    const { unmount: unmountStrictEarly } = render(
      <StrictMode>
        <Terminal />
      </StrictMode>
    );
    act(() => {
      vi.advanceTimersByTime(5500);
    });
    unmountStrictEarly();
    expect(vi.getTimerCount()).toBe(0);
  });
});
