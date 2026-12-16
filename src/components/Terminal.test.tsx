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

describe('Terminal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('affiche les lignes progressivement à chaque intervalle', () => {
    render(<Terminal />);

    for (const line of EXPECTED_LINES) {
      expect(screen.queryByText(line)).not.toBeInTheDocument();
    }
    expect(screen.getByText('Chargement des modules...')).toBeInTheDocument();

    EXPECTED_LINES.forEach((line, index) => {
      act(() => {
        vi.advanceTimersByTime(700);
      });

      for (let i = 0; i <= index; i++) {
        expect(screen.getByText(EXPECTED_LINES[i])).toBeInTheDocument();
      }
      for (let i = index + 1; i < EXPECTED_LINES.length; i++) {
        expect(screen.queryByText(EXPECTED_LINES[i])).not.toBeInTheDocument();
      }
      expect(line).toBe(EXPECTED_LINES[index]);
    });

    expect(
      screen.queryByText('✅ Chargement terminé — Prêt à démarrer.')
    ).not.toBeInTheDocument();
  });

  it('affiche le message de fin ~2 s puis referme et démonte complètement le panneau du DOM', () => {
    render(<Terminal />);

    act(() => {
      vi.advanceTimersByTime(4200);
    });

    const panel = screen.getByTestId('terminal-panel');
    expect(panel).toHaveAttribute('aria-hidden', 'false');
    expect(panel).toHaveClass('opacity-100', 'grid-rows-[1fr]');
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    // Le message reste visible pendant ~2 s avant le début du repli
    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('opacity-100');
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    // Début de la phase de fermeture animée à +2000 ms
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('terminal-panel')).toHaveClass(
      'opacity-0',
      'grid-rows-[0fr]',
      'mb-0'
    );

    // Fin de l'animation de fermeture (+500 ms) : démontage complet du DOM
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.queryByTestId('terminal-panel')).not.toBeInTheDocument();
    expect(screen.queryByText('Chargement des modules...')).not.toBeInTheDocument();
    expect(
      screen.queryByText('✅ Chargement terminé — Prêt à démarrer.')
    ).not.toBeInTheDocument();
    for (const line of EXPECTED_LINES) {
      expect(screen.queryByText(line)).not.toBeInTheDocument();
    }
    expect(vi.getTimerCount()).toBe(0);
  });

  it('respecte prefers-reduced-motion en fermant directement sans phase de transition', () => {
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

    act(() => {
      vi.advanceTimersByTime(4200);
    });

    const doneMessage = screen.getByText('✅ Chargement terminé — Prêt à démarrer.');
    expect(doneMessage).toBeInTheDocument();
    expect(doneMessage).not.toHaveClass('animate-pulse');

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.queryByTestId('terminal-panel')).not.toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('nettoie tous les timers sans effet résiduel après démontage à chaque phase', () => {
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');

    // Démontage pendant l'affichage progressif
    const { unmount: unmountEarly } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountEarly();
    expect(clearIntervalSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    // Démontage pendant l'état terminé (~2 s)
    const { unmount: unmountAfterDone } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(4200);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountAfterDone();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    // Démontage pendant la phase de fermeture
    clearTimeoutSpy.mockClear();
    const { unmount: unmountDuringClosing } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(6200);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('opacity-0');
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountDuringClosing();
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
      vi.advanceTimersByTime(4200);
    });
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.queryByTestId('terminal-panel')).not.toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);

    unmount();
    expect(vi.getTimerCount()).toBe(0);

    // Vérifie aussi un démontage anticipé sous StrictMode
    const { unmount: unmountStrictEarly } = render(
      <StrictMode>
        <Terminal />
      </StrictMode>
    );
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    unmountStrictEarly();
    expect(vi.getTimerCount()).toBe(0);
  });
});
