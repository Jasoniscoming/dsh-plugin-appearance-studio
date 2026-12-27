/**
 * Sync Appearance Studio with the theme catalogue shipped by the installed
 * dsh-ppt plugin. The generated file is checked in, so the browser bundle has
 * no runtime dependency on dsh-ppt; `npm run build` refreshes it when dsh-ppt
 * is available on this machine.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
export const generatedFile = join(root, 'src', 'presentation-themes.generated.js');

/** Default location of the desktop profile's dsh-ppt colour catalogue. */
export function findPresentationThemesFile() {
  const candidates = [
    process.env.DSH_PPT_THEMES,
    join(homedir(), '.dsh', 'profiles', 'desktop', 'node_modules', 'dsh-ppt', 'skills', 'dsh-ppt', 'scripts', 'deck-themes.mjs'),
  ];
  return candidates.find((candidate) => candidate && existsSync(candidate)) || null;
}

/** Resolve the dsh-ppt client bundle that declares the manual UI font pairings. */
export function findPresentationClientFile(themeFile) {
  const candidates = [
    process.env.DSH_PPT_CLIENT,
    themeFile ? resolve(dirname(themeFile), '..', '..', '..', 'lib', 'client.js') : null,
    join(homedir(), '.dsh', 'profiles', 'desktop', 'node_modules', 'dsh-ppt', 'lib', 'client.js'),
  ];
  return candidates.find((candidate) => candidate && existsSync(candidate)) || null;
}

/** Stable labels for the five heading/body stacks used by the deck themes. */
export function deckFontKey(fonts) {
  const heading = fonts && fonts.heading || '';
  const body = fonts && fonts.body || '';
  if (heading.startsWith('Georgia')) return 'editorial-serif';
  if (heading.includes('Arial Black')) return 'bold-display';
  if (heading.startsWith('"Avenir Next"') && body.startsWith('"Inter"')) return 'geometric-heading';
  if (heading.startsWith('"Avenir Next"')) return 'geometric-humanist';
  return 'modern-sans';
}

/**
 * Read dsh-ppt's own `DSH_FONTS` names and its `[data-dsh-font]` CSS stacks.
 * The `auto` entry has no override block in dsh-ppt; on this side the default is
 * instead bound to the deck theme's own heading/body stacks, so every explicit
 * manual option must have a real CSS rule.
 */
export function extractPresentationFonts(clientSource) {
  const arrayStart = clientSource.indexOf('const DSH_FONTS = Object.freeze([');
  if (arrayStart < 0) throw new Error('dsh-ppt client did not declare DSH_FONTS.');
  const arrayEnd = clientSource.indexOf(']);', arrayStart);
  if (arrayEnd < 0) throw new Error('dsh-ppt DSH_FONTS array is incomplete.');
  const declarations = clientSource.slice(arrayStart, arrayEnd);
  const entries = [...declarations.matchAll(/Object\.freeze\(\{\s*id:\s*'([^']+)',\s*zh:\s*'([^']+)',\s*zhShort:\s*'([^']+)',\s*en:\s*'([^']+)',\s*enShort:\s*'([^']+)'\s*\}\)/g)]
    .map((match) => ({ id: match[1], name: match[2], shortName: match[3], englishName: match[4], englishShortName: match[5] }));
  if (entries.length === 0) throw new Error('dsh-ppt DSH_FONTS could not be parsed.');
  const fonts = [];
  for (const entry of entries) {
    if (entry.id === 'auto') continue;
    const rule = new RegExp(`:root\\[data-dsh-font="${entry.id}"\\][^{]*\\{([^}]+)\\}`);
    const match = clientSource.match(rule);
    if (!match) throw new Error(`dsh-ppt is missing the [data-dsh-font="${entry.id}"] font rule.`);
    const vars = {};
    for (const part of match[1].split(';')) {
      const colon = part.indexOf(':');
      if (colon < 0) continue;
      vars[part.slice(0, colon).trim()] = part.slice(colon + 1).trim();
    }
    for (const key of ['--dsh-font-display', '--dsh-font-body', '--dsh-font-mono']) {
      if (!vars[key]) throw new Error(`dsh-ppt font "${entry.id}" is missing ${key}.`);
    }
    fonts.push({
      ...entry,
      display: vars['--dsh-font-display'],
      body: vars['--dsh-font-body'],
      mono: vars['--dsh-font-mono'],
      displayWeight: Number(vars['--dsh-display-weight']) || 700,
    });
  }
  if (fonts.length < 7) throw new Error(`Expected at least 7 explicit dsh-ppt font pairings, received ${fonts.length}.`);
  return fonts;
}

function rgbLuminance(hex) {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  return channels.reduce((sum, channel, index) => {
    const linear = channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][index];
  }, 0);
}

/**
 * Translate a presentation palette into a host palette while keeping the
 * original canvas, surfaces, ink, accent and contrast-safe accent text.
 */
export function toUiTheme(theme, mixHex) {
  const p = theme.palette;
  const t = theme.tokens;
  const dark = Boolean(theme.dark);
  const inkOnAccent = t.inkOnAccent || p.fg;
  const accentHover = rgbLuminance(inkOnAccent) > 0.45
    ? mixHex(t.accentPrimary, '#000000', 0.12)
    : mixHex(t.accentPrimary, '#FFFFFF', 0.12);
  const palette = {
    canvas: t.canvas,
    sidebar: mixHex(t.canvas, t.surface2, dark ? 0.72 : 0.60),
    surface: t.surface1,
    surface2: t.surface2,
    surface3: mixHex(t.surface2, t.inkPrimary, dark ? 0.08 : 0.055),
    text: t.inkPrimary,
    secondary: t.inkSecondary,
    muted: t.inkMuted,
    accent: t.accentPrimary,
    accentText: t.accentText,
    accentHover,
    onAccent: inkOnAccent,
    link: t.accentText,
  };
  return {
    id: theme.id,
    name: theme.name.zh,
    englishName: theme.name.en,
    subtitle: theme.mood.zh,
    bestFor: theme.bestFor.zh,
    scheme: dark ? 'dark' : 'light',
    dark,
    radiusPx: theme.radiusPx,
    chromeStyle: theme.chromeStyle,
    fonts: {
      display: theme.fonts.heading,
      body: theme.fonts.body,
    },
    fontKey: deckFontKey(theme.fonts),
    palette,
    preview: [palette.sidebar, palette.surface, palette.accent],
    // Raw inputs used by dsh-ppt's own cover-pattern renderers. Keeping these
    // beside the UI palette lets the host reuse the presentation geometry
    // without loading dsh-ppt in the browser.
    patternTokens: {
      accent: t.accentPrimary,
      accentSecondary: t.accentSecondary || t.accentPrimary,
      hairline: t.hairline || '#CBD5E1',
    },
    deckPalette: { ...p },
  };
}

export function buildGeneratedModule(themes, meta, fonts = []) {
  const lines = [
    '// Generated by scripts/sync-presentation-themes.mjs. Do not edit by hand.',
    '// Source: dsh-ppt\'s own deck-themes.mjs and lib/client.js; run the sync script after upgrading dsh-ppt.',
    `export const PRESENTATION_CATALOG = Object.freeze(${JSON.stringify(meta, null, 2)});`,
    `export const PRESENTATION_THEMES = Object.freeze(${JSON.stringify(themes, null, 2)});`,
    `export const PRESENTATION_FONTS = Object.freeze(${JSON.stringify(fonts, null, 2)});`,
    '',
  ];
  return lines.join('\n');
}

export async function syncPresentationThemes(options = {}) {
  const source = options.sourcePath || findPresentationThemesFile();
  if (!source || !existsSync(source)) {
    if (options.strict) throw new Error('dsh-ppt theme catalogue not found. Set DSH_PPT_THEMES to deck-themes.mjs.');
    if (!existsSync(generatedFile)) throw new Error('No synced presentation theme snapshot exists yet.');
    if (!options.quiet) console.warn('[appearance-studio] dsh-ppt not found; keeping the checked-in presentation theme snapshot.');
    return { synced: false, inSync: true, source: null, generatedFile };
  }

  const deckThemes = await import(pathToFileURL(source).href);
  if (!deckThemes.THEMES || !Array.isArray(deckThemes.THEME_IDS) || typeof deckThemes.mixHex !== 'function') {
    throw new Error('The presentation theme catalogue did not expose THEMES, THEME_IDS and mixHex.');
  }
  const raw = deckThemes.THEME_IDS.map((id) => deckThemes.THEMES[id]).filter(Boolean);
  if (raw.length === 0 || raw.length !== deckThemes.THEME_IDS.length) throw new Error('dsh-ppt returned an incomplete theme catalogue.');
  // Match Style Studio's presentation order: daylight themes first, stage themes second.
  const ordered = [...raw.filter((theme) => !theme.dark), ...raw.filter((theme) => theme.dark)];
  const lightCount = raw.filter((theme) => !theme.dark).length;
  const darkCount = raw.length - lightCount;
  const packageFile = resolve(dirname(source), '..', '..', '..', 'package.json');
  let sourceVersion = 'unknown';
  try {
    sourceVersion = JSON.parse(readFileSync(packageFile, 'utf8')).version || sourceVersion;
  } catch (_error) {
    // The theme data is still usable when a custom catalogue has no package.json beside it.
  }
  const fontSource = options.clientSourcePath || findPresentationClientFile(source);
  if (!fontSource) throw new Error('dsh-ppt client bundle not found. Set DSH_PPT_CLIENT to lib/client.js.');
  const fontSourceText = readFileSync(fontSource, 'utf8');
  const fonts = extractPresentationFonts(fontSourceText);
  const meta = {
    name: 'dsh-ppt',
    sourceVersion,
    sourceFile: 'skills/dsh-ppt/scripts/deck-themes.mjs',
    sourceSha256: createHash('sha256').update(readFileSync(source)).digest('hex').slice(0, 16),
    fontSourceFile: 'lib/client.js',
    fontSourceSha256: createHash('sha256').update(fontSourceText).digest('hex').slice(0, 16),
    manualFontCount: fonts.length,
    themeCount: raw.length,
    lightCount,
    darkCount,
  };
  const themes = ordered.map((theme) => toUiTheme(theme, deckThemes.mixHex));
  const content = buildGeneratedModule(themes, meta, fonts);
  const previous = existsSync(generatedFile) ? readFileSync(generatedFile, 'utf8') : '';
  const inSync = previous === content;
  if (options.checkOnly) return { synced: false, inSync, source, generatedFile, meta };
  if (!inSync) {
    mkdirSync(dirname(generatedFile), { recursive: true });
    writeFileSync(generatedFile, content, 'utf8');
  }
  if (!options.quiet) {
    console.log(`[appearance-studio] ${raw.length} presentation themes (${lightCount} light / ${darkCount} dark) ${inSync ? 'already in sync' : 'synced'} from dsh-ppt ${sourceVersion}.`);
  }
  return { synced: !inSync, inSync, source, fontSource, generatedFile, meta, themes, fonts };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Deliberately fail loudly for the standalone sync command; the build script
  // calls the function directly and can fall back to its checked-in snapshot.
  const result = await syncPresentationThemes({ strict: true });
  if (process.argv.includes('--check') && !result.inSync) {
    console.error('[appearance-studio] Theme snapshot is out of date. Run `npm run sync-themes`.');
    process.exitCode = 1;
  }
}
