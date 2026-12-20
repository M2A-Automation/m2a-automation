import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REQUIRED_DIST_FILES = ['index.html', 'robots.txt', 'sitemap.xml', '404.html', 'site.webmanifest'];
const FORBIDDEN_ENV_HOSTS = ['example.com', 'exemple', 'localhost', '127.0.0.1'];

function getProjectPaths() {
  const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  return { distDir: join(rootDir, 'dist'), srcDir: join(rootDir, 'src') };
}

function resolveDistFileCaseSensitive(distDir, rawPath) {
  const cleanPath = rawPath.split(/[?#]/)[0].trim();
  if (!cleanPath || cleanPath.includes('\\')) return { ok: false, reason: 'chemin vide ou séparateur invalide' };
  const rawSegments = cleanPath.replace(/^\/+/, '').split('/');
  if (rawSegments.some((segment) => segment === '..' || segment === '.')) {
    return { ok: false, reason: 'traversée de répertoire interdite (.. ou .)' };
  }
  const segments = rawSegments.filter(Boolean);
  if (segments.length === 0) return { ok: false, reason: 'chemin racine sans fichier cible' };

  let currentDir = distDir;
  for (let i = 0; i < segments.length; i += 1) {
    const segment = segments[i];
    if (!readdirSync(currentDir).includes(segment)) {
      return { ok: false, reason: `introuvable avec la casse exacte (${segment})` };
    }
    const candidate = join(currentDir, segment);
    const stats = statSync(candidate, { throwIfNoEntry: false });
    if (!stats) return { ok: false, reason: `entrée inaccessible (${segment})` };
    if (i < segments.length - 1) {
      if (!stats.isDirectory()) return { ok: false, reason: `segment intermédiaire non dossier (${segment})` };
      currentDir = candidate;
    } else if (!stats.isFile()) {
      return { ok: false, reason: `la cible n'est pas un fichier (${cleanPath})` };
    }
  }
  return { ok: true };
}

function readDistFileIfValid(distDir, fileName) {
  return resolveDistFileCaseSensitive(distDir, fileName).ok ? readFileSync(join(distDir, fileName), 'utf8') : null;
}

function checkRequiredFiles(distDir, errors) {
  if (!statSync(distDir, { throwIfNoEntry: false })?.isDirectory()) {
    errors.push("Le dossier dist/ est absent. Exécutez d'abord « npm run build ».");
    return false;
  }
  for (const fileName of REQUIRED_DIST_FILES) {
    const result = resolveDistFileCaseSensitive(distDir, fileName);
    if (!result.ok) errors.push(`Fichier requis manquant dans dist/ : ${fileName} (${result.reason}).`);
  }
  return true;
}

function checkManifest(distDir, errors) {
  const raw = readDistFileIfValid(distDir, 'site.webmanifest');
  if (raw === null) return 0;

  let manifest;
  try {
    manifest = JSON.parse(raw);
  } catch (err) {
    errors.push(`Le fichier dist/site.webmanifest n'est pas un JSON valide : ${err.message}`);
    return 0;
  }
  if (!manifest || typeof manifest !== 'object' || !Array.isArray(manifest.icons) || manifest.icons.length === 0) {
    errors.push('Le manifeste dist/site.webmanifest doit contenir un tableau "icons" non vide.');
    return 0;
  }

  let validIcons = 0;
  for (const [index, icon] of manifest.icons.entries()) {
    if (!icon || typeof icon !== 'object' || typeof icon.src !== 'string' || !icon.src.trim()) {
      errors.push(`Entrée d'icône invalide dans site.webmanifest à l'index ${index}.`);
      continue;
    }
    const result = resolveDistFileCaseSensitive(distDir, icon.src);
    if (!result.ok) errors.push(`Icône manquante dans site.webmanifest (${icon.src}) : ${result.reason}.`);
    else validIcons += 1;
  }
  return validIcons;
}

function collectLocalPaths(content, pattern) {
  const paths = [];
  for (const match of content.matchAll(pattern)) {
    const raw = match[1];
    if (raw.startsWith('/') && !raw.startsWith('//') && raw.split(/[?#]/)[0] !== '/') paths.push(raw);
  }
  return paths;
}

function checkLocalAssets(paths, htmlContent, errors) {
  const sources = [];
  if (htmlContent) {
    sources.push({ label: 'dist/index.html', refs: collectLocalPaths(htmlContent, /(?:src|href)\s*=\s*["']([^"']+)["']/gi) });
  }
  for (const dataRel of ['data/clients.ts', 'data/portfolio.ts']) {
    const dataPath = join(paths.srcDir, dataRel);
    if (statSync(dataPath, { throwIfNoEntry: false })?.isFile()) {
      sources.push({ label: `src/${dataRel}`, refs: collectLocalPaths(readFileSync(dataPath, 'utf8'), /['"]([^'"]+)['"]/g) });
    }
  }
  const componentsDir = join(paths.srcDir, 'components');
  if (statSync(componentsDir, { throwIfNoEntry: false })?.isDirectory()) {
    for (const entry of readdirSync(componentsDir)) {
      if (!entry.endsWith('.tsx') || entry.endsWith('.test.tsx') || entry.endsWith('.spec.tsx')) continue;
      const content = readFileSync(join(componentsDir, entry), 'utf8');
      sources.push({ label: `src/components/${entry}`, refs: collectLocalPaths(content, /(?:src|href|fallbackSrc)\s*=\s*["']([^"']+)["']/gi) });
    }
  }

  const verifiedAssets = new Set();
  for (const source of sources) {
    for (const assetRef of source.refs) {
      const result = resolveDistFileCaseSensitive(paths.distDir, assetRef);
      if (!result.ok) errors.push(`Asset local introuvable depuis ${source.label} (${assetRef}) : ${result.reason}.`);
      else verifiedAssets.add(assetRef.split(/[?#]/)[0]);
    }
  }
  return verifiedAssets.size;
}

function extractHtmlAttr(tag, attrName) {
  const match = tag.match(new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return match ? (match[1] ?? match[2] ?? '').trim() : '';
}

function checkNoInsecureHttp(content, fileLabel, errors) {
  for (const httpUrl of content.match(/http:\/\/[^\s"'<>]+/gi) ?? []) {
    if (!httpUrl.startsWith('http://www.w3.org/')) {
      errors.push(`URL HTTP non sécurisée détectée dans ${fileLabel} : ${httpUrl}`);
    }
  }
}

function checkOriginsAndHttp(distDir, html, errors) {
  const urlEntries = [];
  if (html) {
    checkNoInsecureHttp(html, 'dist/index.html', errors);
    const canonicalTag = Array.from(html.matchAll(/<link\b[^>]*>/gi), (m) => m[0]).find(
      (tag) => extractHtmlAttr(tag, 'rel').toLowerCase() === 'canonical',
    );
    urlEntries.push({ label: 'dist/index.html link[rel="canonical"]', value: canonicalTag ? extractHtmlAttr(canonicalTag, 'href') : '' });

    const metaTargets = new Map([['og:url', ''], ['og:image', ''], ['twitter:image', '']]);
    for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
      const key = (extractHtmlAttr(tag, 'property') || extractHtmlAttr(tag, 'name')).toLowerCase();
      if (metaTargets.has(key)) metaTargets.set(key, extractHtmlAttr(tag, 'content'));
    }
    for (const [key, value] of metaTargets.entries()) urlEntries.push({ label: `dist/index.html meta[${key}]`, value });
  }

  const robots = readDistFileIfValid(distDir, 'robots.txt');
  if (robots !== null) {
    checkNoInsecureHttp(robots, 'dist/robots.txt', errors);
    const sitemaps = robots.split(/\r?\n/).map((line) => line.match(/^\s*Sitemap:\s*(\S+)/i)?.[1] ?? '').filter(Boolean);
    if (sitemaps.length === 0) errors.push('Directive "Sitemap:" manquante dans dist/robots.txt.');
    for (const sitemapUrl of sitemaps) urlEntries.push({ label: 'dist/robots.txt Sitemap', value: sitemapUrl });
  }

  const sitemap = readDistFileIfValid(distDir, 'sitemap.xml');
  if (sitemap !== null) {
    const locs = Array.from(sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi), (m) => m[1]);
    if (locs.length === 0) errors.push('Aucune balise <loc> trouvée dans dist/sitemap.xml.');
    for (const locUrl of locs) urlEntries.push({ label: 'dist/sitemap.xml <loc>', value: locUrl });
  }

  const origins = new Set();
  for (const { label, value } of urlEntries) {
    if (!value) { errors.push(`URL manquante ou vide pour ${label}.`); continue; }
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== 'https:') errors.push(`L'URL pour ${label} doit utiliser https:// (${value}).`);
      else origins.add(parsed.origin);
    } catch {
      errors.push(`URL invalide pour ${label} : ${value}`);
    }
  }
  if (origins.size > 1) errors.push(`Origines HTTPS incohérentes : ${Array.from(origins).join(', ')}.`);
  return origins.size === 1 ? Array.from(origins)[0] : null;
}

function checkStrictEnv(errors) {
  if (!process.argv.includes('--strict-env')) return false;
  const rawEndpoint = process.env.VITE_CONTACT_FORM_ENDPOINT?.trim() ?? '';
  if (!rawEndpoint) {
    errors.push('Mode --strict-env : VITE_CONTACT_FORM_ENDPOINT doit être définie et non vide.');
    return true;
  }
  try {
    const parsed = new URL(rawEndpoint);
    if (parsed.protocol !== 'https:') {
      errors.push(`Mode --strict-env : VITE_CONTACT_FORM_ENDPOINT doit utiliser https:// (${rawEndpoint}).`);
    }
    const host = parsed.hostname.toLowerCase();
    if (!host || FORBIDDEN_ENV_HOSTS.some((token) => host.includes(token))) {
      errors.push(`Mode --strict-env : hôte interdit ou factice dans VITE_CONTACT_FORM_ENDPOINT (${host || 'vide'}).`);
    }
  } catch {
    errors.push(`Mode --strict-env : VITE_CONTACT_FORM_ENDPOINT n'est pas une URL valide (${rawEndpoint}).`);
  }
  return true;
}

function main() {
  const paths = getProjectPaths();
  const errors = [];
  const hasDist = checkRequiredFiles(paths.distDir, errors);
  const htmlContent = hasDist ? (readDistFileIfValid(paths.distDir, 'index.html') ?? '') : '';
  const iconsCount = hasDist ? checkManifest(paths.distDir, errors) : 0;
  const assetsCount = hasDist ? checkLocalAssets(paths, htmlContent, errors) : 0;
  const verifiedOrigin = hasDist ? checkOriginsAndHttp(paths.distDir, htmlContent, errors) : null;
  const strictEnvEnabled = checkStrictEnv(errors);

  if (errors.length > 0) {
    console.error(`Échec du contrôle de mise en ligne (${errors.length} erreur${errors.length > 1 ? 's' : ''}) :`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }

  console.log('Contrôle pré-livraison réussi : le dossier dist/ est prêt pour la mise en ligne.');
  console.log(`- Fichiers requis validés : ${REQUIRED_DIST_FILES.length}`);
  console.log(`- Icônes du manifeste validées : ${iconsCount}`);
  console.log(`- Assets locaux vérifiés (casse exacte) : ${assetsCount}`);
  console.log(`- Origine HTTPS unique vérifiée : ${verifiedOrigin}`);
  console.log(`- Contrôle strict de l'environnement (--strict-env) : ${strictEnvEnabled ? 'activé et valide' : 'non demandé'}`);
}

main();
