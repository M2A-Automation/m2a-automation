import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ScrollToTop from './ScrollToTop';

describe('ScrollToTop', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 0,
    });
  });

  it("n'affiche pas le bouton lorsque window.scrollY vaut 0 ou 400", () => {
    render(<ScrollToTop />);

    expect(
      screen.queryByRole('button', { name: 'Retour en haut de la page' })
    ).not.toBeInTheDocument();

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 400,
    });
    fireEvent.scroll(window);

    expect(
      screen.queryByRole('button', { name: 'Retour en haut de la page' })
    ).not.toBeInTheDocument();
  });

  it('affiche le bouton dès le montage lorsque window.scrollY > 400', () => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 401,
    });

    render(<ScrollToTop />);

    expect(screen.getByRole('button', { name: 'Retour en haut de la page' })).toBeInTheDocument();
  });

  it('affiche puis masque dynamiquement le bouton lors des événements scroll', () => {
    render(<ScrollToTop />);

    expect(
      screen.queryByRole('button', { name: 'Retour en haut de la page' })
    ).not.toBeInTheDocument();

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 520,
    });
    fireEvent.scroll(window);

    expect(screen.getByRole('button', { name: 'Retour en haut de la page' })).toBeInTheDocument();

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 180,
    });
    fireEvent.scroll(window);

    expect(
      screen.queryByRole('button', { name: 'Retour en haut de la page' })
    ).not.toBeInTheDocument();
  });

  it('enregistre un écouteur scroll passif au montage et le nettoie au démontage', () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener');
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

    try {
      const { unmount } = render(<ScrollToTop />);

      expect(addEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function), {
        passive: true,
      });

      const scrollCall = addEventListenerSpy.mock.calls.find(([eventName]) => eventName === 'scroll');
      const registeredListener = scrollCall?.[1];
      expect(registeredListener).toEqual(expect.any(Function));

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', registeredListener);
    } finally {
      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    }
  });

  it('défile en douceur vers le haut de la page au clic par défaut', async () => {
    const user = userEvent.setup();
    const scrollToSpy = vi.spyOn(window, 'scrollTo');

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 650,
    });

    render(<ScrollToTop />);

    await user.click(screen.getByRole('button', { name: 'Retour en haut de la page' }));

    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    });
  });

  it('respecte prefers-reduced-motion: reduce avec un défilement instantané', async () => {
    const user = userEvent.setup();
    const scrollToSpy = vi.spyOn(window, 'scrollTo');
    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 650,
    });

    try {
      render(<ScrollToTop />);

      await user.click(screen.getByRole('button', { name: 'Retour en haut de la page' }));

      expect(scrollToSpy).toHaveBeenCalledWith({
        top: 0,
        behavior: 'auto',
      });
    } finally {
      matchMediaSpy.mockRestore();
    }
  });
});
