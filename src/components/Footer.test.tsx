import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Footer from '@/components/Footer';

describe('Footer', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("n'expose ni email, ni téléphone, ni localisation, ni pays, ni lien factice #", () => {
    vi.stubEnv('VITE_LINKEDIN_URL', '');
    vi.stubEnv('VITE_FACEBOOK_URL', '');

    const { container } = render(<Footer />);

    expect(container.textContent).not.toMatch(/contact@m2a-automation\.com/i);
    expect(container.textContent).not.toMatch(/\+216/);
    expect(container.textContent).not.toMatch(/Tunis/i);
    expect(container.textContent).not.toMatch(/Tunisie/i);

    const links = container.querySelectorAll('a');
    links.forEach((link) => {
      expect(link.getAttribute('href')).not.toBe('#');
    });
  });

  it("affiche dynamiquement l'année courante dans la mention de copyright", () => {
    render(<Footer />);
    const currentYear = new Date().getFullYear();

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      new RegExp(`© ${currentYear} M2A Automation\\. Tous droits réservés\\.`, 'i')
    );
  });

  it('rend les services cliquables vers #services et un accès vers #contact', () => {
    render(<Footer />);

    const expectedServices = [
      'Études & Programmation',
      'Supervision & Vision',
      'Mise en service & Dépannage',
      'Réseaux & Communication',
    ];

    for (const serviceLabel of expectedServices) {
      const serviceLink = screen.getByRole('link', { name: serviceLabel });
      expect(serviceLink).toHaveAttribute('href', '#services');
    }

    const contactLink = screen.getByRole('link', { name: /Demander un devis/i });
    expect(contactLink).toHaveAttribute('href', '#contact');
  });

  it("masque les réseaux sociaux s'ils ne sont pas configurés et les affiche sinon", () => {
    vi.stubEnv('VITE_FACEBOOK_URL', '');
    vi.stubEnv('VITE_LINKEDIN_URL', '');

    const { rerender } = render(<Footer />);
    expect(
      screen.queryByRole('link', { name: /Facebook M2A Automation/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /LinkedIn M2A Automation/i })
    ).not.toBeInTheDocument();

    vi.stubEnv('VITE_FACEBOOK_URL', 'https://www.facebook.com/m2a-exemple');
    vi.stubEnv('VITE_LINKEDIN_URL', 'https://www.linkedin.com/company/m2a-exemple');
    rerender(<Footer />);

    const fbLink = screen.getByRole('link', { name: /Facebook M2A Automation/i });
    expect(fbLink).toHaveAttribute('href', 'https://www.facebook.com/m2a-exemple');
    expect(fbLink).toHaveAttribute('target', '_blank');
    expect(fbLink).toHaveAttribute('rel', 'noopener noreferrer');

    const liLink = screen.getByRole('link', { name: /LinkedIn M2A Automation/i });
    expect(liLink).toHaveAttribute('href', 'https://www.linkedin.com/company/m2a-exemple');
    expect(liLink).toHaveAttribute('target', '_blank');
    expect(liLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('utilise des titres de niveau <h2> pour ses colonnes et des attributs accessibles sur les liens sociaux', () => {
    vi.stubEnv('VITE_FACEBOOK_URL', 'https://www.facebook.com/m2a-exemple');
    vi.stubEnv('VITE_LINKEDIN_URL', 'https://www.linkedin.com/company/m2a-exemple');

    render(<Footer />);

    const columnHeadings = screen.getAllByRole('heading', { level: 2 });
    expect(columnHeadings).toHaveLength(2);
    expect(columnHeadings[0]).toHaveTextContent('Nos Services');
    expect(columnHeadings[1]).toHaveTextContent('Contact');
    expect(screen.queryByRole('heading', { level: 4 })).not.toBeInTheDocument();

    const fbLink = screen.getByRole('link', { name: 'Facebook M2A Automation' });
    const liLink = screen.getByRole('link', { name: 'LinkedIn M2A Automation' });
    expect(fbLink.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(liLink.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('charge le logo du pied de page en différé de façon cohérente', () => {
    render(<Footer />);

    const logo = screen.getByRole('img', { name: 'M2A Automation Logo' });
    expect(logo).toHaveAttribute('src', '/logo-m2a.png');
    expect(logo).toHaveAttribute('loading', 'lazy');
    expect(logo).toHaveAttribute('decoding', 'async');
  });
});
