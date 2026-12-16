import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Hero from '@/components/Hero';
import { portfolioProjects } from '@/data/portfolio';
import { services } from '@/data/services';

const CANONICAL_URL = 'https://m2a-automation.com/';
const SITEMAP_URL = 'https://m2a-automation.com/sitemap.xml';

const UNOFFERED_CLAIMS = [/cybersécurité/i, /ia embarquée/i, /maintenance prédictive/i];
const FORBIDDEN_PRIVACY_LEAKS = [
  /Tunisie/i,
  /Tunis/i,
  /\+216/,
  /contact@m2a-automation\.com/i,
];

const ROOT_DIR = existsSync(resolve(process.cwd(), 'package.json'))
  ? process.cwd()
  : resolve(dirname(fileURLToPath(import.meta.url)), '../..');

function resolveRootFile(relativePath: string): string {
  return resolve(ROOT_DIR, relativePath);
}

function readRootFile(relativePath: string): string {
  return readFileSync(resolveRootFile(relativePath), 'utf8');
}

describe('Artefacts SEO, cohérence éditoriale et CI', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('configure les métadonnées SEO, Open Graph et Twitter Card dans index.html', () => {
    const html = readRootFile('index.html');
    const doc = new DOMParser().parseFromString(html, 'text/html');

    expect(doc.documentElement.getAttribute('lang')).toBe('fr');
    expect(doc.title).toContain('M2A Automation');

    const description = doc
      .querySelector('meta[name="description"]')
      ?.getAttribute('content')
      ?.trim();
    expect(description).toBeTruthy();
    expect(description).toMatch(/Siemens/i);
    expect(description).toMatch(/Schneider/i);
    expect(description).toMatch(/Rockwell/i);
    expect(description).toMatch(/supervision/i);
    expect(description).toMatch(/vision industrielle/i);
    expect(description).toMatch(/mise en service/i);
    expect(description).toMatch(/dépannage/i);
    expect(description).toMatch(/réseaux industriels/i);

    for (const pattern of [...FORBIDDEN_PRIVACY_LEAKS, ...UNOFFERED_CLAIMS]) {
      expect(html).not.toMatch(pattern);
    }

    const robotsMeta = doc.querySelector('meta[name="robots"]')?.getAttribute('content');
    expect(robotsMeta).toBe('index, follow');

    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    expect(canonical).toBe(CANONICAL_URL);

    const ogType = doc.querySelector('meta[property="og:type"]')?.getAttribute('content');
    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
    const ogDescription = doc
      .querySelector('meta[property="og:description"]')
      ?.getAttribute('content');
    const ogUrl = doc.querySelector('meta[property="og:url"]')?.getAttribute('content');
    const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');

    expect(ogType).toBe('website');
    expect(ogTitle).toContain('M2A Automation');
    expect(ogDescription).toBe(description);
    expect(ogUrl).toBe(CANONICAL_URL);
    expect(ogImage).toMatch(/^https:\/\/m2a-automation\.com\/logo-m2a\.png$/);

    const twitterCard = doc.querySelector('meta[name="twitter:card"]')?.getAttribute('content');
    const twitterTitle = doc.querySelector('meta[name="twitter:title"]')?.getAttribute('content');
    const twitterDescription = doc
      .querySelector('meta[name="twitter:description"]')
      ?.getAttribute('content');
    const twitterImage = doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content');

    expect(twitterCard).toMatch(/^summary(_large_image)?$/);
    expect(twitterTitle).toContain('M2A Automation');
    expect(twitterDescription).toBe(description);
    expect(twitterImage).toMatch(/\/logo-m2a\.png$/);
  });

  it('fournit un fichier public/robots.txt valide autorisant l’indexation et pointant vers le sitemap', () => {
    const robotsPath = 'public/robots.txt';
    expect(existsSync(resolveRootFile(robotsPath))).toBe(true);

    const robotsContent = readRootFile(robotsPath);
    expect(robotsContent).toMatch(/^User-agent:\s*\*/m);
    expect(robotsContent).toMatch(/^Allow:\s*\//m);
    expect(robotsContent).toContain(`Sitemap: ${SITEMAP_URL}`);
  });

  it('fournit un fichier public/sitemap.xml syntaxiquement valide avec l’URL canonique', () => {
    const sitemapPath = 'public/sitemap.xml';
    expect(existsSync(resolveRootFile(sitemapPath))).toBe(true);

    const sitemapXml = readRootFile(sitemapPath);
    expect(sitemapXml.trimStart().startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);

    const xmlDoc = new DOMParser().parseFromString(sitemapXml, 'application/xml');
    expect(xmlDoc.getElementsByTagName('parsererror')).toHaveLength(0);

    const urlset = xmlDoc.documentElement;
    expect(urlset.tagName).toBe('urlset');
    expect(urlset.getAttribute('xmlns')).toBe('http://www.sitemaps.org/schemas/sitemap/0.9');

    const locElements = Array.from(xmlDoc.getElementsByTagName('loc'));
    expect(locElements.map((node) => node.textContent?.trim())).toContain(CANONICAL_URL);
  });

  it('configure un workflow GitHub Actions CI exécutant typecheck, lint, test et build', () => {
    const ciPath = '.github/workflows/ci.yml';
    expect(existsSync(resolveRootFile(ciPath))).toBe(true);

    const ciContent = readRootFile(ciPath);
    expect(ciContent).toMatch(/\bpush:/);
    expect(ciContent).toMatch(/\bpull_request:/);
    expect(ciContent).toContain('actions/checkout@v4');
    expect(ciContent).toContain('actions/setup-node@v4');
    expect(ciContent).toMatch(/node-version:\s*['"]?20['"]?/);
    expect(ciContent).toMatch(/cache:\s*['"]?npm['"]?/);
    expect(ciContent).toContain('npm ci');
    expect(ciContent).toContain('npm run typecheck');
    expect(ciContent).toContain('npm run lint');
    expect(ciContent).toContain('npm test');
    expect(ciContent).toContain('npm run build');
  });

  it('garantit la cohérence sémantique entre Hero, Terminal, Services et Portfolio', () => {
    vi.useFakeTimers();

    const { container, unmount } = render(createElement(Hero));
    act(() => {
      vi.advanceTimersByTime(4200);
    });

    expect(
      screen.getByText(/Votre partenaire expert en automatisme industriel/i)
    ).toBeInTheDocument();

    const heroText = container.textContent ?? '';
    for (const pattern of UNOFFERED_CLAIMS) {
      expect(heroText).not.toMatch(pattern);
    }

    expect(heroText).toMatch(/automatisme industriel/i);
    expect(heroText).toMatch(/supervision/i);
    expect(heroText).toMatch(/vision industrielle/i);
    expect(heroText).toMatch(/Interfaces Homme-Machine/i);
    expect(heroText).toMatch(/réseaux industriels/i);
    expect(heroText).toMatch(/mise en service/i);

    const catalogText = [
      ...services.flatMap((service) => [service.title, service.description, ...service.features]),
      ...portfolioProjects.flatMap((project) => [
        project.title,
        project.description,
        project.industrialContext,
        project.deployedSolution,
        ...project.technologies,
        ...project.benefits,
      ]),
    ].join(' ');

    for (const pattern of UNOFFERED_CLAIMS) {
      expect(catalogText).not.toMatch(pattern);
    }

    expect(services).toHaveLength(4);
    unmount();
  });
});
