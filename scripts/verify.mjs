/**
 * Dependency-free checks for the presentation-synced palette and background tables.
 * Run with: node scripts/verify.mjs
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { __test__ } from '../src/client.js';
import { PRESENTATION_CATALOG, PRESENTATION_FONTS, PRESENTATION_THEMES } from '../src/presentation-themes.generated.js';
import { deckFontKey, extractPresentationFonts, findPresentationClientFile, syncPresentationThemes } from './sync-presentation-themes.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const { THEMES, SCENES, NATIVE, EXTRA_FONT_OPTIONS, FONT_IDS, FONT_OPTIONS, fontFor, materialize, paletteFor, backgroundFor, contrast, rgbTuple } = __test__;
const sceneIds = ['none', 'dots', 'grid', 'rings', 'waves', 'isometric-mesh', 'editorial-arcs'];

// The checked-in theme snapshot must describe the installed dsh-ppt catalogue,
// not a hand-maintained approximation. In a clean checkout without dsh-ppt the
// deterministic snapshot is still verified below.
const sync = await syncPresentationThemes({ checkOnly: true, quiet: true });
assert.equal(sync.inSync, true, 'checked-in presentation themes are stale; run npm run sync-themes');
assert.equal(THEMES.length, PRESENTATION_THEMES.length);
assert.equal(THEMES.length, PRESENTATION_CATALOG.themeCount);
assert.ok(THEMES.length >= 24, 'all 24 presentation themes are exposed');
assert.equal(THEMES.filter((theme) => theme.scheme === 'light').length, PRESENTATION_CATALOG.lightCount);
assert.equal(THEMES.filter((theme) => theme.scheme === 'dark').length, PRESENTATION_CATALOG.darkCount);
assert.equal(SCENES.length, sceneIds.length);
assert.deepEqual(SCENES.map((scene) => scene.id), sceneIds, 'six cover patterns plus the plain background');
assert.equal(new Set(THEMES.map((theme) => theme.id)).size, THEMES.length);
assert.equal(new Set(SCENES.map((scene) => scene.id)).size, SCENES.length);
assert.ok(!THEMES.some((theme) => theme.id === 'original'), 'Original remains a reset action, not a 25th presentation theme');

// Type pairings follow dsh-ppt's explicit font table. "auto" in the deck
// picker is equivalent to our "theme" option (the selected theme's own font),
// so the UI exposes the theme default plus seven manual pairings.
assert.equal(PRESENTATION_FONTS.length, PRESENTATION_CATALOG.manualFontCount, 'manual font count matches the catalogue');
assert.equal(PRESENTATION_FONTS.length, 7, 'all seven explicit dsh-ppt font pairings are exposed');
assert.deepEqual(FONT_IDS, ['theme', ...PRESENTATION_FONTS.map((font) => font.id), ...EXTRA_FONT_OPTIONS.map((font) => font.id)], 'font controls cover theme default, every presentation pairing, then the three additional families in order');
assert.equal(FONT_OPTIONS.length, FONT_IDS.length);
assert.deepEqual(FONT_OPTIONS.map((option) => option.id), FONT_IDS);
assert.equal(new Set(FONT_IDS).size, FONT_IDS.length, 'font ids are unique');
for (const font of PRESENTATION_FONTS) {
  assert.ok(font.name && font.englishName, `${font.id}: bilingual font name is present`);
  for (const field of ['display', 'body', 'mono']) {
    assert.ok(typeof font[field] === 'string' && font[field].length > 0 && !/undefined|NaN/.test(font[field]), `${font.id}: ${field} font stack is usable`);
  }
  assert.ok(Number.isFinite(font.displayWeight) && font.displayWeight > 0, `${font.id}: display weight is usable`);
  const option = FONT_OPTIONS.find((item) => item.id === font.id);
  assert.equal(option.name, font.name);
  assert.ok(option.description.includes('dsh-ppt'), `${font.id}: option identifies its presentation source`);
}
assert.equal(FONT_OPTIONS[0].id, 'theme');
assert.equal(EXTRA_FONT_OPTIONS.length, 3, 'three requested extra font options are exposed');
assert.deepEqual(EXTRA_FONT_OPTIONS.map((font) => font.id), ['sf-pro', 'yahei', 'kinghwa']);
for (const font of EXTRA_FONT_OPTIONS) {
  assert.equal(font.source, 'extra');
  assert.ok(font.name && font.englishName && font.description, `${font.id}: extra font has labels and a description`);
  for (const field of ['display', 'body', 'mono']) {
    assert.ok(typeof font[field] === 'string' && font[field].length > 0 && !/undefined|NaN|url\(|@font-face/.test(font[field]), `${font.id}: ${field} extra stack is usable and does not reference unsupported asset URLs`);
  }
  assert.ok(Number.isFinite(font.displayWeight) && font.displayWeight > 0, `${font.id}: extra display weight is usable`);
  assert.equal(FONT_OPTIONS.find((item) => item.id === font.id), font);
}
const sfPro = EXTRA_FONT_OPTIONS.find((font) => font.id === 'sf-pro');
assert.ok(sfPro.display.startsWith('-apple-system') && sfPro.display.includes('"SF Pro Display"') && sfPro.body.includes('"SF Pro Text"'), 'SF Pro stack prefers Apple system faces');
assert.ok(sfPro.display.includes('"Segoe UI"') && sfPro.display.includes('"Microsoft YaHei UI"'), 'SF Pro stack documents its non-Apple fallbacks');
const yahei = EXTRA_FONT_OPTIONS.find((font) => font.id === 'yahei');
assert.ok(yahei.display.includes('"Microsoft YaHei"') && yahei.body.includes('"微软雅黑"'), 'Microsoft YaHei option names the real Windows face');
const kinghwa = EXTRA_FONT_OPTIONS.find((font) => font.id === 'kinghwa');
assert.ok(kinghwa.display.includes('"KingHwaOldSong"') && kinghwa.body.includes('"KingHwa_OldSong"') && kinghwa.body.includes('"京華老宋體"'), 'KingHwa option uses the family names from the official v3.0 name table');
const bundledFont = join(root, 'assets', 'fonts', 'KingHwa_OldSong-v3.0.ttf');
assert.ok(existsSync(bundledFont), 'official KingHwa OldSong v3.0 font is bundled unmodified');
const bundledBytes = readFileSync(bundledFont);
assert.ok(bundledBytes.length > 30000000, 'bundled KingHwa font contains the full character set (not a lossy subset)');
assert.equal(bundledBytes.readUInt32BE(0), 0x00010000, 'bundled KingHwa font is a TrueType font');
assert.equal(createHash('sha256').update(bundledBytes).digest('hex'), 'f7fef9fc413e9e2343f0bb432c51cca41c44b8fe37f071dc86b050896ae9f9e2', 'bundled KingHwa font hash matches the official download');
assert.equal(fontFor(NATIVE.light, 'theme'), null, 'native palette has no presentation font');
assert.equal(fontFor(NATIVE.dark, 'theme'), null, 'native palette has no presentation font in dark mode');
let fontChecks = 0;

let independentChecks = 0;
let patternChecks = 0;
let officialCovers = null;
let officialDeck = null;
if (sync.source) {
  const deck = await import(pathToFileURL(sync.source).href);
  officialDeck = deck;
  const fontFile = findPresentationClientFile(sync.source);
  assert.ok(fontFile, 'installed dsh-ppt client exposes its font table');
  assert.deepEqual(PRESENTATION_FONTS, extractPresentationFonts(readFileSync(fontFile, 'utf8')), 'checked-in font pairings match installed dsh-ppt');
  const coversFile = resolve(dirname(sync.source), 'deck-covers.mjs');
  if (existsSync(coversFile)) officialCovers = await import(pathToFileURL(coversFile).href);
  assert.equal(THEMES.length, deck.THEME_IDS.length, 'UI theme count matches dsh-ppt');
  const expectedOrder = [...deck.THEME_IDS.filter((id) => !deck.THEMES[id].dark), ...deck.THEME_IDS.filter((id) => deck.THEMES[id].dark)];
  assert.deepEqual(THEMES.map((theme) => theme.id), expectedOrder, 'daylight themes first, stage themes second');
  for (const theme of THEMES) {
    const source = deck.THEMES[theme.id];
    assert.ok(source, `installed dsh-ppt still provides ${theme.id}`);
    assert.equal(theme.name, source.name.zh, `${theme.id}: Chinese name matches dsh-ppt`);
    assert.equal(theme.englishName, source.name.en, `${theme.id}: English name matches dsh-ppt`);
    assert.equal(theme.subtitle, source.mood.zh, `${theme.id}: mood matches dsh-ppt`);
    assert.deepEqual(theme.deckPalette, { ...source.palette }, `${theme.id}: presentation palette is preserved verbatim`);
    assert.equal(theme.palette.canvas, source.tokens.canvas, `${theme.id}: canvas matches tokens`);
    assert.equal(theme.palette.surface, source.tokens.surface1, `${theme.id}: primary surface matches tokens`);
    assert.equal(theme.palette.surface2, source.tokens.surface2, `${theme.id}: secondary surface matches tokens`);
    assert.equal(theme.palette.text, source.tokens.inkPrimary, `${theme.id}: primary ink matches tokens`);
    assert.equal(theme.palette.muted, source.tokens.inkMuted, `${theme.id}: muted ink matches tokens`);
    assert.equal(theme.palette.accent, source.tokens.accentPrimary, `${theme.id}: accent matches tokens`);
    assert.equal(theme.palette.accentText, source.tokens.accentText, `${theme.id}: accent ink matches tokens`);
    assert.equal(theme.palette.onAccent, source.tokens.inkOnAccent, `${theme.id}: on-accent ink matches tokens`);
    assert.equal(theme.radiusPx, source.radiusPx, `${theme.id}: radius metadata matches`);
    assert.deepEqual(theme.patternTokens, {
      accent: source.tokens.accentPrimary,
      accentSecondary: source.tokens.accentSecondary || source.tokens.accentPrimary,
      hairline: source.tokens.hairline || '#CBD5E1',
    }, `${theme.id}: cover pattern inputs match dsh-ppt tokens`);
    assert.deepEqual(theme.fonts, { display: source.fonts.heading, body: source.fonts.body }, `${theme.id}: theme-native display/body fonts match dsh-ppt`);
    assert.equal(theme.fontKey, deckFontKey(source.fonts), `${theme.id}: font pairing class matches dsh-ppt`);
    const nativeFont = fontFor(theme, 'theme');
    assert.equal(nativeFont.id, 'theme');
    assert.equal(nativeFont.name, '主题原配');
    assert.equal(nativeFont.display, source.fonts.heading);
    assert.equal(nativeFont.body, source.fonts.body);
    assert.equal(nativeFont.mono, null, `${theme.id}: theme-native font keeps DSH's code/mono stack`);
    for (const manual of PRESENTATION_FONTS) {
      const chosen = fontFor(theme, manual.id);
      for (const field of ['id', 'name', 'display', 'body', 'mono', 'displayWeight']) {
        assert.equal(chosen[field], manual[field], `${theme.id}/${manual.id}: explicit font ${field} is used verbatim`);
      }
      fontChecks += 1;
    }
    for (const extra of EXTRA_FONT_OPTIONS) {
      assert.equal(fontFor(theme, extra.id), extra, `${theme.id}/${extra.id}: extra font is independent of the theme palette`);
      fontChecks += 1;
    }
    assert.equal(fontFor(theme, 'not-a-font').id, 'theme', `${theme.id}: unknown font falls back to theme pairing`);
    independentChecks += 1;
  }
}

/** Flatten a solid or translucent rgb()/rgba() value over an opaque canvas. */
function composite(color, canvas) {
  const rgb = color.match(/^rgba?\(([^)]+)\)$/);
  if (!rgb) return color;
  const [r, g, b, alpha = 1] = rgb[1].split(',').map(Number);
  const back = rgbTuple(canvas);
  return '#' + [r, g, b].map((value, index) =>
    Math.round(value * alpha + back[index] * (1 - alpha)).toString(16).padStart(2, '0')
  ).join('');
}

const minimumContrast = (label, surface, ink, theme, scheme, floor = 4.5) => {
  const ratio = contrast(composite(ink, theme.palette.canvas), surface);
  assert.ok(ratio >= floor, `${theme.id}/${scheme}/${label}: contrast ${ratio.toFixed(2)} < ${floor}`);
};

let combinations = 0;
let contrastPairs = 0;
for (const theme of THEMES) {
  assert.ok(theme.palette && theme.palette.canvas && theme.palette.accent, `${theme.id}: palette present`);
  assert.ok(Array.isArray(theme.preview) && theme.preview.length === 3, `${theme.id}: preview colours present`);
  assert.equal(theme.scheme, theme.dark ? 'dark' : 'light', `${theme.id}: light/dark metadata is consistent`);
  assert.ok(theme.palette.accentHover && theme.palette.accentHover !== theme.palette.accent, `${theme.id}: hover accent present`);
  for (const scheme of theme.native ? ['light', 'dark'] : [theme.scheme]) {
    const palette = paletteFor(theme, scheme);
    for (const scene of SCENES) {
      const hasScene = scene.id !== 'none';
      const tokens = materialize(palette, scheme, hasScene);
      const background = backgroundFor(scene.id, scheme, theme);
      assert.equal(background.image === 'none', !hasScene, `${theme.id}/${scene.id}: background visibility`);
      if (hasScene) {
        assert.ok(background.image.includes('linear-gradient'), `${theme.id}/${scene.id}: themed base gradient is present`);
        assert.ok(!/undefined|NaN/.test(JSON.stringify(background)), `${theme.id}/${scene.id}: background has no missing values`);
        assert.deepEqual(background, backgroundFor(scene.id, scheme, theme), `${theme.id}/${scene.id}: background is deterministic`);
        if (!theme.native) {
          const another = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
          assert.notDeepEqual(background, backgroundFor(scene.id, scheme, another), `${theme.id}/${scene.id}: background uses the selected theme palette`);
        }
        if (scene.id === 'grid') {
          assert.ok(background.image.includes('linear-gradient(to right,') && background.image.includes('linear-gradient(to bottom,') && background.repeat === 'repeat, repeat, no-repeat', `${theme.id}/grid: upstream grid tile rule is present`);
          assert.ok(background.size.startsWith('48px 48px, 48px 48px, cover'), `${theme.id}/grid: 48px tile size matches dsh-ppt`);
        } else if (scene.id === 'dots') {
          assert.ok(background.image.includes('radial-gradient(') && background.repeat === 'repeat, no-repeat', `${theme.id}/dots: upstream dot tile rule is present`);
          assert.ok(background.size.startsWith('24px 24px, cover'), `${theme.id}/dots: 24px tile size matches dsh-ppt`);
        } else {
          const uri = background.image.match(/^url\("data:image\/svg\+xml,([^"]+)"\)/);
          assert.ok(uri, `${theme.id}/${scene.id}: official SVG pattern is embedded`);
          const ownSvg = decodeURIComponent(uri[1]);
          if (officialCovers && !theme.native) {
            const up = officialCovers.renderCoverPatternSvgHtml(scene.id, officialDeck.THEMES[theme.id]);
            const attrs = (svg) => [...svg.match(/^<svg[^>]*>/)[0].matchAll(/(viewBox|preserveAspectRatio)="([^"]+)"/g)].map((m) => `${m[1]}=${m[2]}`).join(' ');
            assert.equal(attrs(ownSvg), attrs(up), `${theme.id}/${scene.id}: SVG viewport and anchor equal dsh-ppt`);
            assert.equal(ownSvg.replace(/^<svg[^>]*>/, ''), up.replace(/^<svg[^>]*>/, ''), `${theme.id}/${scene.id}: SVG geometry equals dsh-ppt renderer byte for byte`);
            patternChecks += 1;
          }
        }
      }
      assert.ok(Object.keys(tokens).length >= 80, `${theme.id}/${scene.id}: semantic token coverage`);
      for (const [name, value] of Object.entries(tokens)) {
        assert.ok(typeof value === 'string' && value.length > 0 && !/undefined|NaN/.test(value), `${theme.id}: invalid ${name}`);
      }
      if (!theme.native) {
        // With a cover pattern the nested app-frame layers are transparent so
        // the artwork is not washed out. The visible base is then the themed
        // canvas gradient in backgroundFor(); test ink against the canvas.
        if (hasScene) {
          assert.equal(tokens['--dsw-alias-bg-base'], 'transparent', `${theme.id}/${scene.id}: app frame reveals the backdrop`);
        } else {
          assert.equal(tokens['--dsw-alias-bg-base'], palette.canvas, `${theme.id}/${scene.id}: themed frame is opaque without a backdrop`);
        }
        const canvas = hasScene ? palette.canvas : composite(tokens['--dsw-alias-bg-base'], palette.canvas);
        const surfaces = {
          canvas,
          layer1: composite(tokens['--dsw-alias-bg-layer-1'], palette.canvas),
          layer2: composite(tokens['--dsw-alias-bg-layer-2'], palette.canvas),
        };
        const inks = ['primary', 'secondary', 'muted', 'accent', 'link', 'deepDiving', 'businessPrimary'];
        for (const [surfaceName, surface] of Object.entries(surfaces)) {
          for (const [inkName, inkToken] of Object.entries({
            primary: tokens['--dsw-alias-label-primary'],
            secondary: tokens['--dsw-alias-label-secondary'],
            muted: tokens['--dsw-alias-label-tertiary'],
            accent: tokens['--dsw-alias-brand-text'],
            link: tokens['--dsw-alias-link'],
            deepDiving: tokens['--dsw-alias-label-deep-diving'],
            businessPrimary: tokens['--dsw-alias-state-business-primary'],
          })) {
            minimumContrast(`${inkName} on ${surfaceName}`, surface, inkToken, theme, `${scheme}/${scene.id}`);
            contrastPairs += 1;
          }
        }
        minimumContrast('warnLabel', surfaces.layer2, tokens['--dsw-alias-state-warn-label'], theme, scheme);
        minimumContrast('toast label', tokens['--dsw-alias-toast-bg'], tokens['--dsw-alias-toast-label'], theme, scheme);
        minimumContrast('toast action', tokens['--dsw-alias-toast-bg'], tokens['--dsw-alias-toast-action'], theme, scheme);
        minimumContrast('button primary', palette.accent, tokens['--dsw-alias-label-primary-foreground'], theme, scheme);
        minimumContrast('button hover', palette.accentHover, tokens['--dsw-alias-label-primary-foreground'], theme, scheme);
        minimumContrast('button info', palette.accent, tokens['--dsw-alias-label-primary-foreground'], theme, scheme);
        contrastPairs += 6;
      }
      combinations += 1;
    }
  }
}
assert.ok(contrastPairs > 0, 'presentation theme contrast checks ran');
for (const scheme of ['light', 'dark']) {
  const palette = paletteFor({ native: true }, scheme);
  assert.deepEqual(palette, NATIVE[scheme], 'native palette is preserved');
  const tokens = materialize(palette, scheme, false);
  assert.equal(tokens['--dsw-alias-label-primary'], palette.text, 'native primary ink is unchanged');
  assert.equal(tokens['--dsw-alias-brand-primary'], palette.accent, 'native accent is unchanged');
}

const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const built = readFileSync(join(root, 'lib', 'client.js'), 'utf8');
assert.ok(built.startsWith('// Generated by scripts/build.mjs'), 'bundle was built by the build script');
assert.ok(built.includes('window.__ModuleLoader__.load({'), 'bundle registers with the DSH client module loader');
assert.ok(manifest.name && !manifest.private, 'package is public and has a name');
assert.ok(built.includes(`id: ${JSON.stringify(manifest.name)}`), 'bundle registers the package id from package.json');
assert.ok(manifest.exports?.['./client'] === './lib/client.js', 'package exports the built browser entry');
assert.ok(!/^\s*(import|export)\s/m.test(built.split('\n').slice(1).join('\n').replace(/exports\.(?:inject|apply|__test__)\s*=\s*[^;]+;/g, '')), 'bundle contains no raw ESM statements outside the factory exports');
assert.ok(built.includes('store.reset();'), 'built UI includes the state-synchronised reset path');
assert.ok(built.includes('"sourceVersion": "'), 'built bundle embeds the synced presentation catalogue metadata');
assert.ok(built.includes('明亮投影') && built.includes('沉浸舞台'), 'built UI includes daylight and stage presentation groups');
assert.ok(built.includes('"manualFontCount": 7'), 'built bundle embeds the synced font catalogue metadata');
assert.ok(built.includes('data-font') && built.includes('主题原配') && built.includes('重磅画报黑'), 'built UI exposes the theme default and manual presentation font choices');
assert.ok(built.includes('苹果 SF Pro') && built.includes('微软雅黑') && built.includes('京华老宋体') && built.includes("'data-font-source'"), 'built UI exposes the three additional fonts and labels their source');
assert.ok(built.includes('--dsh-font-family-text-default') && built.includes('--dsh-font-display') && built.includes('--dsh-font-display-weight') && built.includes('data-das-font'), 'built UI applies body, display weight and mono tokens for the selected font');

console.log(`PASS: ${THEMES.length} dsh-ppt themes (${PRESENTATION_CATALOG.lightCount} light / ${PRESENTATION_CATALOG.darkCount} dark) × ${SCENES.length} scenes (${combinations} palette checks, ${contrastPairs} contrast pairs); ${independentChecks} palette + ${patternChecks} official SVG pattern comparisons; ${PRESENTATION_FONTS.length} matched manual font pairings plus 24 theme-native pairings and ${EXTRA_FONT_OPTIONS.length} extra fonts (${fontChecks} explicit font checks); bundle checks and official KingHwa v3.0 hash passed.`);
