import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Services from '@/components/Services';
import { services } from '@/data/services';

describe('Services', () => {
  it('rend la section #services, les 4 cartes de services et leurs listes de fonctionnalités', () => {
    const { container } = render(<Services />);

    const section = container.querySelector('section#services');
    expect(section).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { level: 2, name: /Nos\s+Services/i })
    ).toBeInTheDocument();
    expect(services).toHaveLength(4);

    const cardHeadings = screen.getAllByRole('heading', { level: 3 });
    expect(cardHeadings).toHaveLength(services.length);

    for (const service of services) {
      const cardHeading = screen.getByRole('heading', { level: 3, name: service.title });
      expect(cardHeading).toBeInTheDocument();
      expect(screen.getByText(service.description)).toBeInTheDocument();

      const cardContent = cardHeading.parentElement as HTMLElement;
      const featureList = within(cardContent).getByRole('list');
      const listItems = within(featureList).getAllByRole('listitem');

      expect(listItems).toHaveLength(service.features.length);
      service.features.forEach((feature, index) => {
        expect(listItems[index]).toHaveTextContent(feature);
      });
    }
  });

  it('applique aria-hidden="true" sur toutes les icônes et puces décoratives', () => {
    const { container } = render(<Services />);

    const icons = container.querySelectorAll('svg');
    expect(icons).toHaveLength(services.length);
    icons.forEach((icon) => {
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    const expectedBullets = services.reduce(
      (total, service) => total + service.features.length,
      0
    );
    const listItems = container.querySelectorAll('li');
    expect(listItems).toHaveLength(expectedBullets);

    listItems.forEach((item) => {
      const decorativeBullet = item.querySelector('div');
      expect(decorativeBullet).toBeInTheDocument();
      expect(decorativeBullet).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('respecte la hiérarchie sémantique des titres (<h2> puis <h3> sans saut de niveau)', () => {
    const { container } = render(<Services />);

    const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    expect(headings).toHaveLength(1 + services.length);
    expect(headings[0].tagName).toBe('H2');

    for (const cardHeading of headings.slice(1)) {
      expect(cardHeading.tagName).toBe('H3');
    }

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 4 })).not.toBeInTheDocument();
  });
});
