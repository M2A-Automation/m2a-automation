import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Hero from '@/components/Hero';

const TOTAL_LOADING_MS = 6200;
const DONE_DISPLAY_MS = 2500;
const FADE_DURATION_MS = 400;
const COLLAPSE_DURATION_MS = 500;

describe('Hero', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('déroule les deux étapes de fermeture du Terminal avant son retrait du flux sans casser la mise en page', () => {
    render(<Hero />);

    const heading = screen.getByRole('heading', { level: 1, name: /M2A\s+Automation/i });
    const titleBlock = heading.parentElement;
    const realisationsButton = screen.getByRole('button', { name: 'Voir Réalisations' });
    const contactButton = screen.getByRole('button', { name: 'Contact' });
    const buttonsBlock = realisationsButton.parentElement;
    const terminalPanel = screen.getByTestId('terminal-panel');

    expect(titleBlock).toHaveClass('mb-8', 'sm:mb-10');
    expect(terminalPanel).toBeInTheDocument();
    expect(terminalPanel).toHaveClass('grid-rows-[1fr]', 'opacity-100', 'mb-8', 'sm:mb-10');
    expect(buttonsBlock).not.toHaveClass('mt-8', 'sm:mt-10');
    expect(realisationsButton).toBeInTheDocument();
    expect(contactButton).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS);
    });

    expect(
      screen.getByText('✅ Chargement terminé — Prêt à démarrer.')
    ).toBeInTheDocument();

    // Étape 1 : disparition visuelle (fondu) sans modifier la hauteur ni la marge (boutons immobiles)
    act(() => {
      vi.advanceTimersByTime(DONE_DISPLAY_MS);
    });

    expect(screen.getByTestId('terminal-panel')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('terminal-panel')).toHaveClass(
      'opacity-0',
      'grid-rows-[1fr]',
      'mb-8',
      'sm:mb-10'
    );
    expect(screen.getByTestId('terminal-panel')).not.toHaveClass('grid-rows-[0fr]', 'mb-0');
    expect(buttonsBlock).not.toHaveClass('mt-8', 'sm:mt-10');

    // Étape 2 : repli vertical fluide avant démontage
    act(() => {
      vi.advanceTimersByTime(FADE_DURATION_MS);
    });

    expect(screen.getByTestId('terminal-panel')).toHaveClass(
      'opacity-0',
      'grid-rows-[0fr]',
      'mb-0'
    );

    // Fin du repli : retrait complet du flux
    act(() => {
      vi.advanceTimersByTime(COLLAPSE_DURATION_MS);
    });

    expect(screen.queryByTestId('terminal-panel')).not.toBeInTheDocument();
    expect(heading).toBeInTheDocument();
    expect(titleBlock).toHaveClass('mb-8', 'sm:mb-10');
    expect(buttonsBlock).not.toHaveClass('mt-8', 'sm:mt-10');
    expect(realisationsButton).toBeInTheDocument();
    expect(contactButton).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('nettoie tous les temporisateurs si Hero est démonté avant ou pendant la fermeture du Terminal', () => {
    const { unmount: unmountDuringLoading } = render(<Hero />);

    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountDuringLoading();
    expect(vi.getTimerCount()).toBe(0);

    const { unmount: unmountDuringFading } = render(<Hero />);
    act(() => {
      vi.advanceTimersByTime(TOTAL_LOADING_MS + DONE_DISPLAY_MS);
    });
    expect(screen.getByTestId('terminal-panel')).toHaveClass('opacity-0', 'grid-rows-[1fr]');
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmountDuringFading();
    expect(vi.getTimerCount()).toBe(0);
  });
});
