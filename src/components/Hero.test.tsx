import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Hero from '@/components/Hero';

describe('Hero', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('retire le panneau Terminal du flux après la fermeture automatique sans casser la mise en page', () => {
    render(<Hero />);

    const heading = screen.getByRole('heading', { level: 1, name: /M2A\s+Automation/i });
    const titleBlock = heading.parentElement;
    const realisationsButton = screen.getByRole('button', { name: 'Voir Réalisations' });
    const contactButton = screen.getByRole('button', { name: 'Contact' });
    const buttonsBlock = realisationsButton.parentElement;
    const terminalPanel = screen.getByTestId('terminal-panel');

    expect(titleBlock).toHaveClass('mb-8', 'sm:mb-10');
    expect(terminalPanel).toBeInTheDocument();
    expect(terminalPanel).toHaveClass('mb-8', 'sm:mb-10');
    expect(buttonsBlock).not.toHaveClass('mt-8', 'sm:mt-10');
    expect(realisationsButton).toBeInTheDocument();
    expect(contactButton).toBeInTheDocument();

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
    expect(heading).toBeInTheDocument();
    expect(realisationsButton).toBeInTheDocument();
    expect(contactButton).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('nettoie tous les temporisateurs si Hero est démonté avant la fermeture du Terminal', () => {
    const { unmount } = render(<Hero />);

    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
