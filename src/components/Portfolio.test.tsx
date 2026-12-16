import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { PORTFOLIO_FALLBACK_IMAGE, portfolioProjects } from '@/data/portfolio';
import Portfolio from './Portfolio';

describe('Portfolio et PortfolioModal', () => {
  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('affiche les réalisations avec des images locales en chargement différé', () => {
    render(<Portfolio />);

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(portfolioProjects.length);

    portfolioProjects.forEach((project, index) => {
      const image = images[index];
      expect(image).toHaveAttribute('src', project.image);
      expect(image.getAttribute('src')).not.toContain('pexels.com');
      expect(image).toHaveAttribute('loading', 'lazy');
      expect(image).toHaveAttribute('decoding', 'async');
    });
  });

  it('ouvre la modale au clic sur « Voir les détails » avec les 4 sections métier', async () => {
    const user = userEvent.setup();
    render(<Portfolio />);

    const targetProject = portfolioProjects[0];
    const triggerButton = screen.getByRole('button', {
      name: `Voir les détails de ${targetProject.title}`,
    });

    await user.click(triggerButton);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'portfolio-modal-title');

    const title = within(dialog).getByRole('heading', { level: 3, name: targetProject.title });
    expect(title).toHaveAttribute('id', 'portfolio-modal-title');

    expect(within(dialog).getByText('Contexte industriel')).toBeInTheDocument();
    expect(within(dialog).getByText(targetProject.industrialContext)).toBeInTheDocument();

    expect(within(dialog).getByText('Solution déployée')).toBeInTheDocument();
    expect(within(dialog).getByText(targetProject.deployedSolution)).toBeInTheDocument();

    expect(within(dialog).getByText('Bénéfices')).toBeInTheDocument();
    for (const benefit of targetProject.benefits) {
      expect(within(dialog).getByText(benefit)).toBeInTheDocument();
    }

    expect(within(dialog).getByText('Technologies associées')).toBeInTheDocument();
    for (const tech of targetProject.technologies) {
      expect(within(dialog).getByText(tech)).toBeInTheDocument();
    }

    expect(document.body.style.overflow).toBe('hidden');
    expect(
      within(dialog).getByRole('button', { name: 'Fermer la fenêtre de détails' })
    ).toHaveFocus();
  });

  it('ferme la modale via le bouton croix, la touche Échap et le backdrop en restaurant le focus', async () => {
    const user = userEvent.setup();
    render(<Portfolio />);

    const secondProject = portfolioProjects[1];
    const triggerButton = screen.getByRole('button', {
      name: `Voir les détails de ${secondProject.title}`,
    });

    // 1. Fermeture via le bouton croix
    await user.click(triggerButton);
    const closeIconButton = screen.getByRole('button', {
      name: 'Fermer la fenêtre de détails',
    });
    await user.click(closeIconButton);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(triggerButton).toHaveFocus();

    // 2. Fermeture via la touche Échap
    await user.click(triggerButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(triggerButton).toHaveFocus();

    // 3. Fermeture via clic sur le backdrop
    await user.click(triggerButton);
    const backdrop = screen.getByTestId('portfolio-modal-backdrop');
    await user.click(backdrop);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(triggerButton).toHaveFocus();
  });

  it('piège le focus clavier avec Tab et Shift+Tab à l’intérieur de la modale', async () => {
    const user = userEvent.setup();
    render(<Portfolio />);

    const triggerButton = screen.getByRole('button', {
      name: `Voir les détails de ${portfolioProjects[2].title}`,
    });
    await user.click(triggerButton);

    const dialog = screen.getByRole('dialog');
    const topCloseButton = within(dialog).getByRole('button', {
      name: 'Fermer la fenêtre de détails',
    });
    const footerCloseButton = within(dialog).getByRole('button', { name: 'Fermer' });

    expect(topCloseButton).toHaveFocus();

    await user.tab();
    expect(footerCloseButton).toHaveFocus();

    await user.tab();
    expect(topCloseButton).toHaveFocus();

    await user.tab({ shift: true });
    expect(footerCloseButton).toHaveFocus();
  });

  it('restaure le défilement du body si le composant est démonté alors que la modale est ouverte', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Portfolio />);

    const triggerButton = screen.getByRole('button', {
      name: `Voir les détails de ${portfolioProjects[0].title}`,
    });
    await user.click(triggerButton);
    expect(document.body.style.overflow).toBe('hidden');

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('bascule vers l’image de repli locale en cas d’erreur de chargement sans boucle infinie', () => {
    render(<Portfolio />);

    const firstImage = screen.getAllByRole('img')[0];
    expect(firstImage).toHaveAttribute('src', portfolioProjects[0].image);

    fireEvent.error(firstImage);
    expect(firstImage).toHaveAttribute('src', PORTFOLIO_FALLBACK_IMAGE);

    // Un second événement d'erreur sur l'image de repli ne doit ni planter ni boucler
    fireEvent.error(firstImage);
    expect(firstImage).toHaveAttribute('src', PORTFOLIO_FALLBACK_IMAGE);
  });
});
