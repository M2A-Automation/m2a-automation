import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Header from '@/components/Header';

const SECTIONS = [
  { label: 'Accueil', id: 'accueil', top: 100 },
  { label: 'Services', id: 'services', top: 500 },
  { label: 'Réalisations', id: 'realisations', top: 900 },
  { label: 'Contact', id: 'contact', top: 1300 },
] as const;

function renderHeaderWithSections() {
  const result = render(
    <>
      <Header />
      <main>
        {SECTIONS.map((section) => (
          <section key={section.id} id={section.id}>
            {section.label}
          </section>
        ))}
      </main>
    </>
  );

  for (const section of SECTIONS) {
    const el = document.getElementById(section.id);
    if (el) {
      vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        top: section.top,
        bottom: section.top + 200,
        left: 0,
        right: 1024,
        width: 1024,
        height: 200,
        x: 0,
        y: section.top,
        toJSON: () => ({}),
      });
    }
  }

  return result;
}

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 0,
    });
  });

  it('affiche les 4 liens dans la navigation desktop et mobile', () => {
    const { container } = renderHeaderWithSections();
    const navs = container.querySelectorAll('nav');

    expect(navs).toHaveLength(2);

    const desktopNav = within(navs[0] as HTMLElement);
    const mobileNav = within(navs[1] as HTMLElement);

    for (const section of SECTIONS) {
      expect(
        desktopNav.getByRole('button', { name: `Aller à la section ${section.label}` })
      ).toHaveTextContent(section.label);
      expect(
        mobileNav.getByRole('button', { name: `Aller à la section ${section.label}` })
      ).toHaveTextContent(section.label);
    }
  });

  it('bascule et ferme le menu mobile via le bouton et via l’overlay', async () => {
    const user = userEvent.setup();
    const { container } = renderHeaderWithSections();

    const toggleButton = screen.getByRole('button', { name: 'Ouvrir le menu' });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('div[aria-hidden="true"]')).not.toBeInTheDocument();

    await user.click(toggleButton);

    const closeButton = screen.getByRole('button', { name: 'Fermer le menu' });
    expect(closeButton).toHaveAttribute('aria-expanded', 'true');

    const overlay = container.querySelector('div[aria-hidden="true"]');
    expect(overlay).toBeInTheDocument();

    await user.click(overlay as HTMLElement);

    expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(container.querySelector('div[aria-hidden="true"]')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
    expect(screen.getByRole('button', { name: 'Fermer le menu' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    await user.click(screen.getByRole('button', { name: 'Fermer le menu' }));
    expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('cible effectivement les 4 sections du DOM en navigation desktop et mobile', async () => {
    const user = userEvent.setup();
    const scrollToSpy = vi.spyOn(window, 'scrollTo');
    const { container } = renderHeaderWithSections();

    const navs = container.querySelectorAll('nav');
    const desktopNav = within(navs[0] as HTMLElement);
    const mobileNav = within(navs[1] as HTMLElement);

    for (const section of SECTIONS) {
      expect(document.getElementById(section.id)).toBeInTheDocument();

      await user.click(
        desktopNav.getByRole('button', { name: `Aller à la section ${section.label}` })
      );

      expect(scrollToSpy).toHaveBeenLastCalledWith({
        top: Math.max(0, section.top - 80),
        behavior: 'smooth',
      });
    }

    for (const section of SECTIONS) {
      await user.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
      expect(screen.getByRole('button', { name: 'Fermer le menu' })).toHaveAttribute(
        'aria-expanded',
        'true'
      );

      await user.click(
        mobileNav.getByRole('button', { name: `Aller à la section ${section.label}` })
      );

      expect(scrollToSpy).toHaveBeenLastCalledWith({
        top: Math.max(0, section.top - 80),
        behavior: 'smooth',
      });
      expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
        'aria-expanded',
        'false'
      );
    }
  });
});
