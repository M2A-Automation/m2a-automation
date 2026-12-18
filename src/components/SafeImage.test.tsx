import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SafeImage from '@/components/SafeImage';

describe('SafeImage', () => {
  it('rend l’image nominale avec loading="lazy" et decoding="async" par défaut', () => {
    render(
      <SafeImage
        src="/images/machine.jpg"
        fallbackSrc="/images/fallback.jpg"
        alt="Machine automatisée"
        className="rounded-lg"
        width={640}
        height={480}
      />
    );

    const img = screen.getByRole('img', { name: 'Machine automatisée' });
    expect(img).toHaveAttribute('src', '/images/machine.jpg');
    expect(img).toHaveAttribute('alt', 'Machine automatisée');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('decoding', 'async');
    expect(img).toHaveClass('rounded-lg');
    expect(img).toHaveAttribute('width', '640');
    expect(img).toHaveAttribute('height', '480');
    expect(img).not.toHaveAttribute('data-fallback-applied');
  });

  it('permet de surcharger loading et decoding par props', () => {
    render(
      <SafeImage
        src="/images/hero.jpg"
        fallbackSrc="/images/fallback.jpg"
        alt="Visuel principal"
        loading="eager"
        decoding="sync"
      />
    );

    const img = screen.getByRole('img', { name: 'Visuel principal' });
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('decoding', 'sync');
  });

  it('bascule vers fallbackSrc sur erreur sans déclencher de boucle infinie', () => {
    render(
      <SafeImage
        src="/images/introuvable.jpg"
        fallbackSrc="/images/fallback.jpg"
        alt="Ligne de production"
      />
    );

    const img = screen.getByRole('img', { name: 'Ligne de production' });
    expect(img).toHaveAttribute('src', '/images/introuvable.jpg');
    expect(img).not.toHaveAttribute('data-fallback-applied');

    fireEvent.error(img);

    expect(img).toHaveAttribute('src', '/images/fallback.jpg');
    expect(img).toHaveAttribute('data-fallback-applied', 'true');

    // Une erreur supplémentaire sur l'image de repli ne doit pas provoquer de boucle
    fireEvent.error(img);

    expect(img).toHaveAttribute('src', '/images/fallback.jpg');
    expect(img).toHaveAttribute('data-fallback-applied', 'true');
  });

  it('utilise immédiatement fallbackSrc lorsque src est vide', () => {
    render(
      <SafeImage
        src=""
        fallbackSrc="/images/fallback.jpg"
        alt="Image sans source"
      />
    );

    const img = screen.getByRole('img', { name: 'Image sans source' });
    expect(img).toHaveAttribute('src', '/images/fallback.jpg');
    expect(img).not.toHaveAttribute('data-fallback-applied');
  });

  it("réinitialise l'état de repli lorsque la prop src change", () => {
    const { rerender } = render(
      <SafeImage
        src="/images/cassee.jpg"
        fallbackSrc="/images/fallback.jpg"
        alt="Équipement industriel"
      />
    );

    const img = screen.getByRole('img', { name: 'Équipement industriel' });
    fireEvent.error(img);

    expect(img).toHaveAttribute('src', '/images/fallback.jpg');
    expect(img).toHaveAttribute('data-fallback-applied', 'true');

    rerender(
      <SafeImage
        src="/images/valide.jpg"
        fallbackSrc="/images/fallback.jpg"
        alt="Équipement industriel"
      />
    );

    expect(img).toHaveAttribute('src', '/images/valide.jpg');
    expect(img).not.toHaveAttribute('data-fallback-applied');

    fireEvent.error(img);
    expect(img).toHaveAttribute('src', '/images/fallback.jpg');
    expect(img).toHaveAttribute('data-fallback-applied', 'true');
  });
});
