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

  it('affiche l’état terminé et reste affiché sans disparaître après le chargement', () => {
    render(<Terminal />);

    act(() => {
      vi.advanceTimersByTime(4200);
    });

    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    const progressContainer = screen.getByText('Chargement des modules...').parentElement;
    expect(progressContainer).toHaveAttribute('aria-hidden', 'false');
    expect(progressContainer).toHaveClass('opacity-100');

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(progressContainer).toHaveAttribute('aria-hidden', 'true');
    expect(progressContainer).toHaveClass('opacity-0');

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    for (const line of EXPECTED_LINES) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();
  });

  it('nettoie les timers sans effet résiduel après démontage', () => {
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');

    const { unmount: unmountEarly } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountEarly();
    expect(clearIntervalSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    const { unmount: unmountAfterDone } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(4200);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountAfterDone();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(10000);
    });
  });
});
