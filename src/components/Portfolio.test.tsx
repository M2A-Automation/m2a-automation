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

  it('affiche les filtres par technologie dérivés de portfolioProjects avec « Tous » actif par défaut', () => {
    render(<Portfolio />);

    const filterGroup = screen.getByRole('group', {
      name: 'Filtrer les réalisations par technologie',
    });
    const uniqueTechnologies = Array.from(
      new Set(portfolioProjects.flatMap((project) => project.technologies))
    );
    const filterButtons = within(filterGroup).getAllByRole('button');

    expect(filterButtons).toHaveLength(uniqueTechnologies.length + 1);

    const allButton = within(filterGroup).getByRole('button', { name: 'Tous' });
    expect(allButton).toHaveAttribute('aria-pressed', 'true');

    for (const technology of uniqueTechnologies) {
      const techButton = within(filterGroup).getByRole('button', { name: technology });
      expect(techButton).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('filtre la grille au clic sur une technologie et réaffiche tout via « Tous »', async () => {
  const user = userEvent.setup();
  render(<Portfolio />);

  // Initial counter
  expect(screen.getByText(/3 réalisations/)).toBeInTheDocument();

  const filterGroup = screen.getByRole('group', { name: 'Filtrer les réalisations par technologie' });
  const targetProject = portfolioProjects[1];
  const targetTechnology = targetProject.technologies[0];
  const expectedProjects = portfolioProjects.filter((project) => project.technologies.includes(targetTechnology));

  const techButton = within(filterGroup).getByRole('button', { name: targetTechnology });
  const allButton = within(filterGroup).getByRole('button', { name: 'Tous' });

  await user.click(techButton);

  expect(techButton).toHaveAttribute('aria-pressed', 'true');
  expect(allButton).toHaveAttribute('aria-pressed', 'false');

  // Counter after filtering
  const resultCount = expectedProjects.length;
  const labelText = `${resultCount} ${resultCount > 1 ? 'réalisations' : 'réalisation'}`;
  expect(screen.getByText(labelText)).toBeInTheDocument();

  const visibleTitles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  expect(visibleTitles).toEqual(expectedProjects.map((p) => p.title));

  await user.click(allButton);

  expect(allButton).toHaveAttribute('aria-pressed', 'true');
  expect(techButton).toHaveAttribute('aria-pressed', 'false');
  // Counter back to total
  expect(screen.getByText(/3 réalisations/)).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(portfolioProjects.length);
});

  it('permet d’ouvrir et de fermer la modale de détail pendant qu’un filtre est actif', async () => {
    const user = userEvent.setup();
    render(<Portfolio />);

    const filterGroup = screen.getByRole('group', {
      name: 'Filtrer les réalisations par technologie',
    });
    const targetProject = portfolioProjects[2];
    const targetTechnology = targetProject.technologies[0];

    const techButton = within(filterGroup).getByRole('button', { name: targetTechnology });
    await user.click(techButton);

    const detailsButton = screen.getByRole('button', {
      name: `Voir les détails de ${targetProject.title}`,
    });
    await user.click(detailsButton);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { level: 3, name: targetProject.title })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Fermer' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(techButton).toHaveAttribute('aria-pressed', 'true');
    expect(detailsButton).toHaveFocus();
  });
});
