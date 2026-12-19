import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Differentiation from '@/components/Differentiation';
import { differentiationItems } from '@/data/differentiation';

describe('Differentiation', () => {
  it('affiche les 4 cartes de differentiationItems avec leurs titres et descriptions', () => {
    render(<Differentiation />);

    expect(differentiationItems).toHaveLength(4);
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /Pourquoi choisir\s+M2A Automation\s+\?/i,
      })
    ).toBeInTheDocument();

    const cardHeadings = screen.getAllByRole('heading', { level: 3 });
    expect(cardHeadings).toHaveLength(differentiationItems.length);

    for (const item of differentiationItems) {
      expect(
        screen.getByRole('heading', { level: 3, name: item.title })
      ).toBeInTheDocument();
      expect(screen.getByText(item.description)).toBeInTheDocument();
    }
  });

  it('masque chaque icône décorative aux lecteurs d’écran via aria-hidden="true"', () => {
    const { container } = render(<Differentiation />);

    const icons = container.querySelectorAll('svg');
    expect(icons).toHaveLength(differentiationItems.length);

    icons.forEach((icon) => {
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('respecte la hiérarchie sémantique des titres (<h2> puis <h3> sans saut de niveau)', () => {
    const { container } = render(<Differentiation />);

    const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    expect(headings).toHaveLength(1 + differentiationItems.length);
    expect(headings[0].tagName).toBe('H2');

    for (const cardHeading of headings.slice(1)) {
      expect(cardHeading.tagName).toBe('H3');
    }

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 4 })).not.toBeInTheDocument();
  });
});
