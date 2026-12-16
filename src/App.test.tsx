import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '@/App';

describe('App', () => {
  it('rend toutes les sections principales de la page', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(
      screen.getByText(/Votre partenaire expert en automatisme industriel/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Ils nous font confiance/i)).toBeInTheDocument();
    expect(screen.getByText(/Pourquoi choisir/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Des solutions complètes d'automatisation industrielle/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Machines spéciales automatisées/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Demande de devis/i })
    ).toBeInTheDocument();
    const currentYear = new Date().getFullYear();
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      new RegExp(`© ${currentYear} M2A Automation\\. Tous droits réservés\\.`, 'i')
    );
  });

  it('contient les 4 ancres de section attendues dans le DOM', () => {
    const { container } = render(<App />);

    const expectedAnchors = ['accueil', 'services', 'realisations', 'contact'];

    for (const anchorId of expectedAnchors) {
      const section = container.querySelector(`section#${anchorId}`);
      expect(section).toBeInTheDocument();
    }
  });

  it('possède un titre principal <h1> unique', () => {
    render(<App />);

    const mainHeadings = screen.getAllByRole('heading', { level: 1 });
    expect(mainHeadings).toHaveLength(1);
    expect(mainHeadings[0]).toHaveTextContent(/M2A\s+Automation/i);
  });
});
