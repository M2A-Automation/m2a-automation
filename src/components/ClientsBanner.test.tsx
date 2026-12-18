import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CLIENT_FALLBACK_LOGO, clients } from '@/data/clients';
import ClientsBanner from './ClientsBanner';

describe('ClientsBanner', () => {
  it('utilise loading="lazy", decoding="async" et applique un fond clair via hasLightBackground', () => {
    const { container } = render(<ClientsBanner />);

    const visibleLogos = screen.getAllByRole('img');
    expect(visibleLogos).toHaveLength(clients.length);

    visibleLogos.forEach((logo, index) => {
      expect(logo).toHaveAttribute('src', clients[index].logo);
      expect(logo).toHaveAttribute('loading', 'lazy');
      expect(logo).toHaveAttribute('decoding', 'async');
    });

    const lightBackgroundCards = container.querySelectorAll('.bg-white');
    expect(lightBackgroundCards).toHaveLength(
      clients.filter((client) => client.hasLightBackground).length * 2
    );
  });

  it('bascule vers le logo de repli en cas d’erreur sans boucle infinie', () => {
    render(<ClientsBanner />);

    const firstLogo = screen.getAllByRole('img')[0];
    fireEvent.error(firstLogo);
    expect(firstLogo).toHaveAttribute('src', CLIENT_FALLBACK_LOGO);

    fireEvent.error(firstLogo);
    expect(firstLogo).toHaveAttribute('src', CLIENT_FALLBACK_LOGO);
  });

  it("masque la seconde boucle de logos aux lecteurs d'écran via aria-hidden=\"true\"", () => {
    const { container } = render(<ClientsBanner />);

    const allImages = container.querySelectorAll('img');
    expect(allImages).toHaveLength(clients.length * 2);

    const hiddenLoopLogos = container.querySelectorAll('div[aria-hidden="true"] img');
    expect(hiddenLoopLogos).toHaveLength(clients.length);
  });

  it("n'applique pas de curseur cliquable sur les cartes de logos non interactives", () => {
    const { container } = render(<ClientsBanner />);

    expect(container.querySelectorAll('.cursor-pointer')).toHaveLength(0);
  });
});
