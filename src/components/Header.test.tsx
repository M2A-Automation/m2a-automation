import { fireEvent, render, screen, within } from '@testing-library/react';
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
    expect(navs[0]).toHaveAttribute('aria-label', 'Navigation principale');
    expect(navs[1]).toHaveAttribute('aria-label', 'Navigation mobile');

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

  it("gère l'accessibilité clavier du menu mobile (tabIndex, focus initial, Échap et retour du focus)", async () => {
    const user = userEvent.setup();
    const { container } = renderHeaderWithSections();

    const toggleButton = screen.getByRole('button', { name: 'Ouvrir le menu' });
    const mobileNav = within(container.querySelectorAll('nav')[1] as HTMLElement);
    const mobileButtons = SECTIONS.map((section) =>
      mobileNav.getByRole('button', { name: `Aller à la section ${section.label}` })
    );

    for (const button of mobileButtons) {
      expect(button).toHaveAttribute('tabindex', '-1');
    }

    toggleButton.focus();
    await user.tab();
    for (const button of mobileButtons) {
      expect(button).not.toHaveFocus();
    }

    await user.click(toggleButton);

    expect(mobileButtons[0]).toHaveFocus();
    for (const button of mobileButtons) {
      expect(button).toHaveAttribute('tabindex', '0');
    }

    await user.tab();
    expect(mobileButtons[1]).toHaveFocus();

    await user.keyboard('{Escape}');

    const reopenedToggleButton = screen.getByRole('button', { name: 'Ouvrir le menu' });
    expect(reopenedToggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(reopenedToggleButton).toHaveFocus();

    for (const button of mobileButtons) {
      expect(button).toHaveAttribute('tabindex', '-1');
    }
  });

  it('respecte prefers-reduced-motion lors du défilement vers une section', async () => {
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

    try {
      const { container } = renderHeaderWithSections();
      const desktopNav = within(container.querySelectorAll('nav')[0] as HTMLElement);

      await user.click(desktopNav.getByRole('button', { name: 'Aller à la section Services' }));

      expect(scrollToSpy).toHaveBeenLastCalledWith({
        top: 500 - 80,
        behavior: 'auto',
      });
    } finally {
      matchMediaSpy.mockRestore();
    }
  });

  it("synchronise l'état de défilement initial avec un écouteur passif et isole backdrop-blur-md hors de <header>", () => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 120,
    });

    const addEventListenerSpy = vi.spyOn(window, 'addEventListener');
    try {
      const { container } = renderHeaderWithSections();

      const header = screen.getByRole('banner');
      expect(header).not.toHaveClass(
        'backdrop-blur-md',
        'transition-all',
        'animate__animated',
        'animate__fadeInDown'
      );

      const innerBar = header.firstElementChild as HTMLElement;
      expect(innerBar).toHaveClass('bg-gray-900/95', 'backdrop-blur-md');

      expect(addEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function), {
        passive: true,
      });

      const headerLogo = within(header).getByRole('img', { name: 'M2A Automation Logo' });
      expect(headerLogo).not.toHaveAttribute('loading', 'lazy');

      const mobileNav = within(container.querySelectorAll('nav')[1] as HTMLElement);
      for (const section of SECTIONS) {
        const mobileButton = mobileNav.getByRole('button', {
          name: `Aller à la section ${section.label}`,
        });
        expect(mobileButton).not.toHaveClass('animate__animated', 'animate__fadeInLeft');
      }
    } finally {
      addEventListenerSpy.mockRestore();
    }
  });

  it('ouvre et ferme le menu mobile et son overlay lorsque window.scrollY > 50 au montage puis après un événement scroll', async () => {
    const user = userEvent.setup();

    const verifyScrolledHeaderAndMobileOverlay = async (container: HTMLElement) => {
      const header = screen.getByRole('banner');
      const innerBar = header.firstElementChild as HTMLElement;
      const mobileNavigation = container.querySelector('#mobile-navigation') as HTMLElement;
      const headerLogo = within(header).getByRole('img', { name: 'M2A Automation Logo' });

      expect(header).not.toHaveClass('animate__animated', 'animate__fadeInDown', 'backdrop-blur-md');
      expect(innerBar).toHaveClass('bg-gray-900/95', 'backdrop-blur-md');
      expect(headerLogo).not.toHaveAttribute('loading', 'lazy');

      await user.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));

      expect(screen.getByRole('button', { name: 'Fermer le menu' })).toHaveAttribute(
        'aria-expanded',
        'true'
      );
      expect(mobileNavigation).toHaveClass('opacity-100', 'translate-y-0');
      expect(mobileNavigation).not.toHaveClass('pointer-events-none');

      const overlay = container.querySelector('div[aria-hidden="true"]');
      expect(overlay).toBeInTheDocument();

      await user.click(overlay as HTMLElement);

      expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
        'aria-expanded',
        'false'
      );
      expect(container.querySelector('div[aria-hidden="true"]')).not.toBeInTheDocument();
      expect(mobileNavigation).toHaveClass('opacity-0', '-translate-y-4', 'pointer-events-none');

      await user.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
      expect(container.querySelector('div[aria-hidden="true"]')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Fermer le menu' }));
      expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
        'aria-expanded',
        'false'
      );
      expect(container.querySelector('div[aria-hidden="true"]')).not.toBeInTheDocument();
    };

    // Cas 1 : page déjà défilée au montage (window.scrollY > 50)
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 120,
    });
    const mountedScrolled = renderHeaderWithSections();
    await verifyScrolledHeaderAndMobileOverlay(mountedScrolled.container);
    mountedScrolled.unmount();

    // Cas 2 : montage en haut de page puis défilement dynamique au-delà de 50px
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 0,
    });
    const dynamicScrolled = renderHeaderWithSections();
    const dynamicHeader = screen.getByRole('banner');
    const dynamicInnerBar = dynamicHeader.firstElementChild as HTMLElement;
    expect(dynamicInnerBar).toHaveClass('bg-transparent');
    expect(dynamicInnerBar).not.toHaveClass('bg-gray-900/95', 'backdrop-blur-md');

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 150,
    });
    fireEvent.scroll(window);

    await verifyScrolledHeaderAndMobileOverlay(dynamicScrolled.container);
  });
});
