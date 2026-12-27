/**
 * Appearance Studio — themes and backgrounds for the DeepSeek Harness desktop UI.
 * Vanilla React (no JSX). Run `node scripts/build.mjs` to emit lib/client.js
 * in the module-registration format served by the DSH client plugin loader.
 */
import { PRESENTATION_THEMES, PRESENTATION_CATALOG, PRESENTATION_FONTS } from './presentation-themes.generated.js';

const STORAGE_KEY = 'dsh.appearance.studio.v1';
const STATE_EVENT = 'dsh-appearance-studio:change';
const STYLE_ID = 'dsh-appearance-studio-styles';
const FONT_THEME = 'theme';
const IS_APPLE_DEVICE = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || '');
const IS_WINDOWS_DEVICE = typeof navigator !== 'undefined' && /^Win/.test(navigator.platform || '');
const OFFICE_SANS_FALLBACK = '"Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", sans-serif';
// Curated extras requested beyond dsh-ppt's own table. SF Pro ships with Apple
// systems only; the other two are named explicitly so their real fonts are used
// when installed. KingHwa OldSong v3.0 is bundled unmodified in assets/fonts.
const EXTRA_FONT_OPTIONS = [
  {
    id: 'sf-pro', name: '苹果 SF Pro', shortName: 'SF Pro', englishName: 'San Francisco / SF Pro',
    source: 'extra', description: 'Apple 系统字体；非 Apple 设备按回退顺序显示',
    display: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "SF Pro", "Helvetica Neue", "Segoe UI Variable Display", "Segoe UI", ${OFFICE_SANS_FALLBACK}`,
    body: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "SF Pro", "Helvetica Neue", "Segoe UI Variable Text", "Segoe UI", ${OFFICE_SANS_FALLBACK}`,
    mono: '"SF Mono", "SFMono-Regular", ui-monospace, Menlo, Monaco, "Cascadia Code", Consolas, monospace',
    displayWeight: 650,
  },
  {
    id: 'yahei', name: '微软雅黑', shortName: '微软雅黑', englishName: 'Microsoft YaHei',
    source: 'extra', description: 'Windows 系统字体；本机已安装',
    display: '"Microsoft YaHei", "微软雅黑", "Microsoft YaHei UI", "Noto Sans SC", sans-serif',
    body: '"Microsoft YaHei", "微软雅黑", "Microsoft YaHei UI", "Noto Sans SC", sans-serif',
    mono: 'Consolas, "Cascadia Code", "Cascadia Mono", "Microsoft YaHei", monospace',
    displayWeight: 700,
  },
  {
    id: 'kinghwa', name: '京华老宋体', shortName: '京华宋', englishName: 'KingHwa OldSong',
    source: 'extra', description: '活字库 v3.0 原版；已安装到本机，运行中的 DSH 首次需重启后启用；不可修改字形',
    display: '"KingHwaOldSong", "KingHwa_OldSong", "京華老宋體", "京華老宋体", "京华老宋体", "STZhongsong", "华文中宋", "Noto Serif SC", SimSun, "宋体", serif',
    body: '"KingHwaOldSong", "KingHwa_OldSong", "京華老宋體", "京華老宋体", "京华老宋体", "STZhongsong", "华文中宋", "Noto Serif SC", SimSun, "宋体", serif',
    mono: '"Cascadia Code", "Cascadia Mono", Consolas, "KingHwaOldSong", "京華老宋體", monospace',
    displayWeight: 700,
  },
];
const FONT_IDS = [FONT_THEME, ...PRESENTATION_FONTS.map((font) => font.id), ...EXTRA_FONT_OPTIONS.map((font) => font.id)];
const FONT_OPTIONS = [
  { id: FONT_THEME, name: '主题原配', source: 'theme', description: '跟随所选主题，使用演示原配字体' },
  ...PRESENTATION_FONTS.map((font) => ({ ...font, source: 'presentation', description: '与演示文稿 dsh-ppt 同源的字体搭配' })),
  ...EXTRA_FONT_OPTIONS,
];
const FONT_BY_ID = new Map(FONT_OPTIONS.map((font) => [font.id, font]));
function extraFontHint(item) {
  if (item.id === 'sf-pro') {
    return IS_APPLE_DEVICE ? '原生系统字体 · 直接启用' : '需 macOS · 当前自动回退';
  }
  if (item.id === 'yahei') return IS_WINDOWS_DEVICE ? 'Windows 字体 · 本机可用' : 'Windows 字体 · 需本机安装';
  if (item.id === 'kinghwa') return '已安装 · 重启 DSH 生效';
  return item.description;
}
const THEME_FONT_HINTS = {
  'modern-sans': 'Inter 现代无衬线',
  'editorial-serif': 'Georgia 衬线标题',
  'geometric-humanist': 'Avenir Next 人文几何',
  'geometric-heading': 'Avenir 标题 · Inter 正文',
  'bold-display': '高冲击展示标题',
};

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { theme: 'original', scene: 'none', font: FONT_THEME };
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return { theme: 'original', scene: 'none', font: FONT_THEME };
    const theme = value.theme === 'original' || THEMES.some((item) => item.id === value.theme) ? value.theme : 'original';
    const scene = SCENES.some((item) => item.id === value.scene) ? value.scene : 'none';
    const font = FONT_IDS.includes(value.font) ? value.font : FONT_THEME;
    return { theme, scene, font };
  } catch (_error) {
    return { theme: 'original', scene: 'none', font: FONT_THEME };
  }
}

let state = { theme: 'original', scene: 'none', font: FONT_THEME };
const store = {
  subscribe(listener) {
    window.addEventListener(STATE_EVENT, listener);
    return () => window.removeEventListener(STATE_EVENT, listener);
  },
  getSnapshot() {
    return state;
  },
  choose(patch) {
    const theme = patch.theme ?? state.theme;
    const scene = patch.scene ?? state.scene;
    const font = patch.font ?? state.font;
    if (theme === state.theme && scene === state.scene && font === state.font) return;
    state = { theme, scene, font };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_error) {
      // Private mode or a locked-down profile: the choice still applies for this session.
    }
    applyTheme(state);
    window.dispatchEvent(new Event(STATE_EVENT));
  },
  reset() {
    state = { theme: 'original', scene: 'none', font: FONT_THEME };
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (_error) {
      // The reset still applies for this session when storage is unavailable.
    }
    applyTheme(state);
    window.dispatchEvent(new Event(STATE_EVENT));
  },
};

/* ------------------------------------------------------------------ */
/* Colour utilities                                                    */
/* ------------------------------------------------------------------ */

function rgbTuple(value) {
  const hex = String(value).trim();
  if (/^#[0-9a-f]{3}$/i.test(hex)) {
    return [0, 1, 2].map((i) => parseInt(hex[i + 1] + hex[i + 1], 16));
  }
  if (/^#[0-9a-f]{6}$/i.test(hex)) {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  return [0, 0, 0];
}

function rgba(hex, alpha) {
  const [r, g, b] = rgbTuple(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function tint(hex, alpha) {
  return rgba(hex, alpha);
}

/** Mix a with b; ratio is the share of a. */
function mix(a, b, ratio) {
  const A = rgbTuple(a);
  const B = rgbTuple(b);
  const channels = A.map((channel, i) => Math.round(channel * ratio + B[i] * (1 - ratio)));
  return '#' + channels.map((channel) => channel.toString(16).padStart(2, '0')).join('');
}

function luminance(hex) {
  const channels = rgbTuple(hex).map((value) => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Keep a presentation ink colour when it already reads clearly on every host
 * surface. If a small pill or elevated surface is slightly too close to the
 * ink, walk it toward the theme's primary ink only as far as WCAG AA needs.
 */
function ensureInkContrast(ink, backgrounds, toward) {
  if (backgrounds.every((background) => contrast(ink, background) >= 4.5)) return ink;
  for (let weight = 0.96; weight >= 0; weight -= 0.04) {
    const candidate = mix(ink, toward, weight);
    if (backgrounds.every((background) => contrast(candidate, background) >= 4.5)) return candidate;
  }
  return toward;
}

/* ------------------------------------------------------------------ */
/* Built-in native palette (used while the "Original" theme is active) */
/* ------------------------------------------------------------------ */

const NATIVE = {
  light: {
    canvas: '#ffffff', sidebar: '#f9fafb', surface: '#ffffff', surface2: '#f5f7fa', surface3: '#eef1f5',
    text: '#0f1115', accent: '#0f1115', accentHover: '#2b2d31', onAccent: '#ffffff', link: '#4176e6',
  },
  dark: {
    canvas: '#151517', sidebar: '#1b1b1c', surface: '#232324', surface2: '#2c2c2e', surface3: '#363739',
    text: '#f5f6f7', accent: '#f5f6f7', accentHover: '#dfe2e6', onAccent: '#17181a', link: '#7aaeff',
  },
};

/* ------------------------------------------------------------------ */
/* Themes — sourced from dsh-ppt's presentation catalogue              */
/* ------------------------------------------------------------------ */

const THEMES = PRESENTATION_THEMES;
const NATIVE_THEME = Object.freeze({
  id: 'original', name: '原生', subtitle: '跟随 DSH 系统深浅', scheme: 'native', native: true, preview: 'split',
});
const THEME_BY_ID = new Map([['original', NATIVE_THEME], ...THEMES.map((theme) => [theme.id, theme])]);

function themeById(id) {
  return THEME_BY_ID.get(id) || NATIVE_THEME;
}

/* ------------------------------------------------------------------ */
/* Backgrounds                                                         */
/* ------------------------------------------------------------------ */

const SCENES = [
  { id: 'none', name: '素色', description: '只保留主题底色' },
  { id: 'dots', name: '建筑点阵', description: '秩序' },
  { id: 'grid', name: '细线坐标网', description: '精密' },
  { id: 'rings', name: '同心圆环', description: '聚焦' },
  { id: 'waves', name: '流体拓扑波纹', description: '流动' },
  { id: 'isometric-mesh', name: '2.5D 菱形网格', description: '空间' },
  { id: 'editorial-arcs', name: '极简社论弧线', description: '留白' },
];
// Restore only after the theme and scene tables above have been initialized.
state = readStored();

function dataUri(svg) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s{2,}/g, ' ').trim())}")`;
}

/* Six cover-pattern families shared with dsh-ppt's presentation covers. */
const PATTERN_IDS = new Set(['dots', 'grid', 'rings', 'waves', 'isometric-mesh', 'editorial-arcs']);

/**
 * Mirrors dsh-ppt's renderCoverPatternSvgHtml (deck-covers.mjs). The four SVG
 * patterns keep the presentation's original viewBox, anchors, geometry,
 * opacity and theme-token rules; the synced tests compare them to dsh-ppt.
 */
function patternSvg(kind, tokens, dark) {
  const col = dark ? '#FFFFFF' : (tokens.accent || '#0057B8');
  const col2 = dark ? (tokens.accent || '#60A5FA') : (tokens.accentSecondary || col);
  const svg = (par, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="${par}">${inner}</svg>`;

  if (kind === 'rings') {
    return svg('xMaxYMid slice', [170, 255, 340].map((r, ri) =>
      `<circle cx="1018" cy="360" r="${r}" fill="none" stroke="${ri === 0 ? col2 : col}" stroke-opacity="${(dark ? 0.14 - ri * 0.025 : 0.15 - ri * 0.025).toFixed(3)}" stroke-width="${ri === 0 ? 1.5 : 1}"/>`).join(''));
  }
  if (kind === 'waves') {
    return svg('none', [0, 1, 2, 3].map((wi) => {
      const y0 = 260 + wi * 38;
      return `<path d="M 380 ${y0 + 70} C 640 ${y0 - 30 + wi * 12}, 860 ${y0 + 110 - wi * 10}, 1280 ${y0 - 20 + wi * 16}" fill="none" stroke="${wi % 2 === 0 ? col : col2}" stroke-opacity="${(0.22 - wi * 0.03).toFixed(2)}" stroke-width="${wi === 0 ? 2 : 1.3}"/>`;
    }).join(''));
  }
  if (kind === 'isometric-mesh') {
    const rx = 60, ry = 32;
    return svg('xMaxYMin slice', [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2], [2, 2], [1.5, 3]].map(([gx, gy], ci) => {
      const cx = 880 + gx * (rx * 1.95), cy = 74 + gy * (ry * 2.05);
      return `<polygon points="${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}" fill="${ci % 3 === 0 ? col : 'none'}" fill-opacity="0.08" stroke="${ci % 2 === 0 ? col : col2}" stroke-opacity="0.18" stroke-width="1.2"/>`;
    }).join(''));
  }
  const hl = tokens.hairline || '#CBD5E1';
  return svg('xMaxYMax slice', [210, 310, 410].map((r, ri) =>
    `<circle cx="1220" cy="660" r="${r}" fill="none" stroke="${ri === 0 ? col2 : col}" stroke-opacity="${(0.16 - ri * 0.03).toFixed(2)}" stroke-width="${ri === 0 ? 1.6 : 1}"/>`).join('') +
    `<line x1="940" y1="40" x2="940" y2="680" stroke="${hl}" stroke-opacity="0.45"/><line x1="780" y1="465" x2="1260" y2="465" stroke="${hl}" stroke-opacity="0.45"/>`);
}

let patternCache = null;
function patternUrl(kind, tokens, dark) {
  const cacheKey = `${kind}:${dark ? 'dark' : 'light'}:${tokens.accent}:${tokens.accentSecondary}:${tokens.hairline}`;
  if (!patternCache) patternCache = {};
  if (!patternCache[cacheKey]) patternCache[cacheKey] = dataUri(patternSvg(kind, tokens, dark));
  return patternCache[cacheKey];
}

/**
 * Compose a presentation cover texture over a gentle tonal wash of the active
 * theme. Grid and dots reproduce deck-covers.mjs's CSS tile rules; the other
 * four use the exact SVG geometry above. Returns per-layer background values so
 * the live shell and both previews share the same rendering.
 */
function backgroundFor(sceneId, scheme, theme) {
  const dark = scheme === 'dark';
  const palette = paletteFor(theme, scheme);
  const tokens = theme.patternTokens || {
    accent: palette.accent,
    accentSecondary: palette.accent,
    hairline: '#CBD5E1',
  };
  const tone = tokens.accent || palette.accent;
  const base = dark
    ? `linear-gradient(155deg, ${mix('#0A0E15', tone, 0.90)} 0%, ${mix('#111827', tone, 0.88)} 52%, ${mix('#080B12', tone, 0.92)} 100%)`
    : `linear-gradient(155deg, ${mix('#FFFFFF', tone, 0.95)} 0%, ${mix('#F2F6FA', tone, 0.91)} 54%, ${mix('#FBF8F2', tone, 0.94)} 100%)`;
  const cover = { size: 'cover', position: 'center', repeat: 'no-repeat' };

  if (sceneId === 'grid') {
    const line = rgba(tokens.hairline || '#CBD5E1', 0.42);
    return {
      image: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px), ${base}`,
      size: '48px 48px, 48px 48px, cover',
      position: '0 0, 0 0, center',
      repeat: 'repeat, repeat, no-repeat',
    };
  }
  if (sceneId === 'dots') {
    return {
      image: `radial-gradient(${rgba(tone, 0.26)} 1.5px, transparent 1.5px), ${base}`,
      size: '24px 24px, cover',
      position: '0 0, center',
      repeat: 'repeat, no-repeat',
    };
  }
  if (['rings', 'waves', 'isometric-mesh', 'editorial-arcs'].includes(sceneId)) {
    return { image: `${patternUrl(sceneId, tokens, dark)}, ${base}`, ...cover };
  }
  return { image: 'none', ...cover };
}

/* ------------------------------------------------------------------ */
/* Applying a theme to the live document                               */
/* ------------------------------------------------------------------ */

function paletteFor(theme, scheme) {
  if (theme.native) return { ...NATIVE[scheme] };
  const p = { ...theme.palette };
  if (!p.accentHover) {
    p.accentHover = scheme === 'dark' ? mix('#ffffff', p.accent, 0.14) : mix('#000000', p.accent, 0.10);
  }
  return p;
}

/**
 * Translate the compact palette into the semantic tokens of the DSH design
 * system. When a pattern or backdrop is visible, the two nested app-frame
 * layers must become transparent — otherwise their sub-10% combined alpha
 * erases the presentation's deliberately delicate cover lines. Cards and
 * menus stay translucent or opaque for legibility.
 */
function materialize(p, scheme, hasScene) {
  const dark = scheme === 'dark';
  const canvas = p.canvas;
  const text = p.text;
  const accent = p.accent;
  // Presentation themes carry their own contrast-tested accent ink and text
  // hierarchy; only the original DSH palette falls back to derived mixes.
  const inkSurfaces = [canvas, p.surface, p.surface2, p.surface3].filter(Boolean);
  const accentInk = ensureInkContrast(p.accentText || accent, inkSurfaces, text);
  const muted = ensureInkContrast(p.muted || mix(text, canvas, dark ? 0.60 : 0.66), inkSurfaces, text);
  const secondary = ensureInkContrast(p.secondary || mix(text, canvas, dark ? 0.78 : 0.76), inkSurfaces, text);
  const sideAlpha = hasScene ? (dark ? 0.78 : 0.78) : 1;
  const cardAlpha = hasScene ? (dark ? 0.89 : 0.94) : 1;
  const hoverAlpha = dark ? 0.09 : 0.065;
  const line1 = dark ? 0.085 : 0.05;
  const line2 = dark ? 0.14 : 0.10;
  const line3 = dark ? 0.19 : 0.14;
  const line4 = dark ? 0.24 : 0.18;
  const surface = (key, alpha = cardAlpha) => rgba(p[key], alpha);
  // Presentation links share the accent ink that was just fitted to host
  // surfaces; the native palette keeps its own dedicated link colour.
  const link = p.link && !p.accentText ? p.link : accentInk;
  const error = dark ? '#FF8E8E' : '#DC2626';
  const errorSoft = dark ? '#FCA5A5' : '#EF4444';
  const success = dark ? '#5ED99A' : '#16A34A';
  const successSoft = dark ? '#86EFAC' : '#22C55E';
  const warn = dark ? '#F5B14C' : '#D97706';
  const warnSoft = dark ? '#FCD34D' : '#F59E0B';
  const warnLabel = ensureInkContrast(dark ? '#F5C16C' : '#A54408', inkSurfaces, dark ? '#FFFFFF' : '#000000');
  const purple = dark ? '#B8A6FF' : '#6D28D9';
  const mono = dark ? '#E8EAED' : '#202124';

  return {
    // AppFrame and its main workspace both consume this token. Leaving it
    // opaque here hides the pattern behind two blended layers.
    '--dsw-alias-bg-base': hasScene ? 'transparent' : canvas,
    '--dsw-alias-bg-document-preview': surface('surface2'),
    '--dsw-alias-bg-layer-1': surface('surface'),
    '--dsw-alias-bg-layer-2': surface('surface2'),
    '--dsw-alias-bg-layer-3': surface('surface3'),
    '--dsw-alias-bg-module-platform': surface('surface2'),
    '--dsw-alias-bg-multi-select': surface('surface2'),
    '--dsw-alias-bg-overlay': p.surface3,
    '--dsw-alias-bg-skeleton': tint(text, dark ? 0.085 : 0.06),
    '--dsw-alias-appearance-selected-fill': tint(accent, 0.16),
    '--dsw-alias-appearance-selected-border': accent,
    '--dsw-alias-border-inverted': 'transparent',
    '--dsw-alias-border-inverted2': 'transparent',
    '--dsw-alias-border-l1': tint(text, line1),
    '--dsw-alias-border-l2': tint(text, line2),
    '--dsw-alias-border-l2-darkmode-thin': tint(text, dark ? 0.085 : 0.06),
    '--dsw-alias-border-l3': tint(text, line3),
    '--dsw-alias-border-l4': tint(text, line4),
    '--dsw-alias-border-selected': accent,
    '--dsw-alias-brand-primary': accent,
    '--dsw-alias-brand-primary-invert': p.onAccent,
    '--dsw-alias-brand-primary-new-colorprimary-new-color': accent,
    '--dsw-alias-brand-text': accentInk,
    '--dsw-alias-button-contrast-fill': text,
    '--dsw-alias-button-elevated-fill': surface('surface'),
    '--dsw-alias-button-floating-fill': surface('surface', hasScene ? 0.96 : 1),
    '--dsw-alias-button-floating-hover': p.surface2,
    '--dsw-alias-button-ghost-active-border': accent,
    '--dsw-alias-button-ghost-active-fill': tint(accent, 0.16),
    '--dsw-alias-button-ghost-active-hover': tint(accent, 0.24),
    '--dsw-alias-button-info-fill': accent,
    '--dsw-alias-button-info-hover': p.accentHover,
    '--dsw-alias-button-primary-dimmed': rgba(accent, 0.38),
    '--dsw-alias-button-primary-fill': accent,
    '--dsw-alias-button-primary-hover': p.accentHover,
    '--dsw-alias-card-fill': surface('surface'),
    '--dsw-alias-card-fill-hover': p.surface2,
    '--dsw-alias-card-tile-fill': tint(accent, dark ? 0.08 : 0.05),
    '--dsw-alias-chart-system': muted,
    '--dsw-alias-hovercard-bg': p.surface3,
    '--dsw-alias-hovercard-label-primary': text,
    '--dsw-alias-hovercard-label-secondary': secondary,
    '--dsw-alias-hovercard-label-tertiary': muted,
    '--dsw-alias-hovercard-state-done': purple,
    '--dsw-alias-hovercard-state-error': error,
    '--dsw-alias-illustration-background': p.surface2,
    '--dsw-alias-illustration-backing': p.surface3,
    '--dsw-alias-illustration-detail': muted,
    '--dsw-alias-illustration-inset': p.surface2,
    '--dsw-alias-illustration-shadow': p.surface2,
    '--dsw-alias-illustration-surface': p.surface2,
    '--dsw-alias-interactive-bg-active': tint(accent, 0.15),
    '--dsw-alias-interactive-bg-hover-accent': tint(accent, dark ? 0.24 : 0.2),
    '--dsw-alias-interactive-bg-hover-danger': dark ? 'rgba(248, 113, 113, 0.14)' : 'rgba(220, 38, 38, 0.07)',
    '--dsw-alias-interactive-bg-hover-solid': p.surface2,
    '--dsw-alias-interactive-bg-hover': tint(accent, hoverAlpha),
    '--dsw-alias-json-tree-hover': tint(accent, hoverAlpha),
    '--dsw-alias-json-tree-icon': muted,
    '--dsw-alias-json-tree-keyword': dark ? '#99C8FF' : '#1C00CF',
    '--dsw-alias-json-tree-number': dark ? '#99C8FF' : '#1C00CF',
    '--dsw-alias-json-tree-property': dark ? '#5DB0D7' : '#881391',
    '--dsw-alias-json-tree-punctuation': mono,
    '--dsw-alias-json-tree-string': dark ? '#F28B82' : '#C41A16',
    '--dsw-alias-label-caption': muted,
    '--dsw-alias-label-deep-diving': accentInk,
    '--dsw-alias-label-deep-diving-shimmer': rgba(accent, 0.4),
    '--dsw-alias-label-dimmed': tint(text, 0.36),
    '--dsw-alias-label-on-color': '#FFFFFF',
    '--dsw-alias-label-primary': text,
    '--dsw-alias-label-primary-bluish': text,
    '--dsw-alias-label-primary-dimmed': text,
    '--dsw-alias-label-primary-foreground': p.onAccent,
    '--dsw-alias-label-primary-inverted': canvas,
    '--dsw-alias-label-secondary': secondary,
    '--dsw-alias-label-shimmer': tint(text, 0.3),
    '--dsw-alias-label-tertiary': muted,
    '--dsw-alias-link': link,
    '--dsw-alias-menu-group-header-fill': rgba(p.surface2, hasScene ? 0.97 : 1),
    '--dsw-alias-menu-icon': secondary,
    '--dsw-alias-markdown-citation': p.surface2,
    '--dsw-alias-markdown-code-block-banner': p.surface2,
    '--dsw-alias-markdown-code-block': p.surface2,
    '--dsw-alias-markdown-code-segment-selected': p.surface,
    '--dsw-alias-markdown-code-segment-unselected': p.surface2,
    '--dsw-alias-markdown-inline-code': p.surface2,
    '--dsw-alias-markdown-placeholder': p.surface2,
    '--dsw-alias-markdown-tag': p.surface2,
    '--dsw-alias-scrollbar-bg-l1': tint(text, dark ? 0.16 : 0.13),
    '--dsw-alias-scrollbar-bg-l2': tint(text, dark ? 0.20 : 0.17),
    '--dsw-alias-scrollbar-hover-l1': tint(text, dark ? 0.3 : 0.27),
    '--dsw-alias-scrollbar-hover-l2': tint(text, dark ? 0.34 : 0.31),
    '--dsw-alias-state-business-primary': accentInk,
    '--dsw-alias-state-business-tertiary': tint(accent, dark ? 0.17 : 0.12),
    '--dsw-alias-state-done-primary': purple,
    '--dsw-alias-state-error-primary': error,
    '--dsw-alias-state-error-secondary': errorSoft,
    '--dsw-alias-state-error-tertiary': rgba(error, dark ? 0.16 : 0.10),
    '--dsw-alias-state-idle-primary': tint(text, 0.35),
    '--dsw-alias-state-success-primary': success,
    '--dsw-alias-state-success-secondary': successSoft,
    '--dsw-alias-state-success-tertiary': rgba(success, dark ? 0.17 : 0.11),
    '--dsw-alias-state-warn-label': warnLabel,
    '--dsw-alias-state-warn-primary': warn,
    '--dsw-alias-state-warn-secondary': warnSoft,
    '--dsw-alias-state-warn-tertiary': rgba(warn, dark ? 0.16 : 0.12),
    '--dsw-alias-switch-thumb': dark ? '#E8ECEF' : '#FFFFFF',
    '--dsw-alias-toast-action': link,
    '--dsw-alias-toast-bg': p.surface3,
    '--dsw-alias-toast-label': text,
    '--dsw-alias-tooltip-bg': p.surface3,
    '--dsw-alias-tooltip-key-bg': p.surface2,
    '--dsw-alias-tooltip-label': text,
    '--dsw-alias-trajectory-accent': link,
    '--dsw-alias-turn-trigger-bg': p.surface2,
    '--dsw-alias-turn-trigger-bg-hover': tint(accent, 0.10),
    '--dsw-specific-bubble-highlight': tint(accent, 0.24),
    '--dsw-specific-bubble': tint(accent, dark ? 0.17 : 0.12),
    '--dsw-specific-guide-hero': p.surface2,
    '--dsw-specific-input-major': surface('surface'),
    '--dsw-specific-login-input': p.surface2,
    '--dsw-specific-menu': surface('surface', hasScene ? 0.97 : 1),
    '--dsw-specific-selector': p.surface2,
    '--dsw-specific-sidebar-fill': rgba(p.sidebar, sideAlpha),
    '--dsw-specific-sidebar-nav-item-active': tint(accent, 0.16),
    '--dsw-specific-sidebar-nav-item-active-accent': tint(accent, 0.23),
    '--dsw-specific-sidebar-right-flash': accent,
    '--dsw-specific-tip': p.surface2,
  };
}

const appliedKeys = new Set();
const schemeClasses = ['dsh-as-scheme-light', 'dsh-as-scheme-dark'];
let lastSignature = null;
const fontRootKeys = [
  '--dsh-font-family-text-default',
  '--dsw-font-family',
  '--dsh-font-display',
  '--dsh-font-display-weight',
  '--dsw-font-family-brand',
  '--dsh-font-family-code-default',
  '--dsh-font-family-code',
  '--ds-font-family-code',
];
let lastFontSignature = null;

/**
 * Resolve the chosen font for the current theme.
 * "theme" follows the presentation deck's own heading/body stacks. The next
 * choices are dsh-ppt's explicit DSH_FONTS pairings; the final options are
 * additional Apple, Windows and Huozicool faces kept separate from that table.
 */
function fontFor(theme, fontId) {
  if (fontId === FONT_THEME) {
    if (!theme || theme.native || !theme.fonts) return null;
    return {
      id: FONT_THEME,
      name: '主题原配',
      description: THEME_FONT_HINTS[theme.fontKey] || '跟随主题的演示字体',
      display: theme.fonts.display,
      body: theme.fonts.body,
      mono: null,
      displayWeight: null,
    };
  }
  const found = FONT_BY_ID.get(fontId);
  return found && found.id !== FONT_THEME ? found : fontFor(theme, FONT_THEME);
}

/**
 * Apply type tokens on the root element, separately from the colour tokens
 * on <body>. That keeps a manual font active with the native palette and lets
 * the presentation-native "theme" option return to the host fonts.
 */
function applyFont(theme, fontId) {
  const root = document.documentElement;
  if (!root) return;
  const spec = fontFor(theme, fontId);
  const signature = spec ? `${spec.id}|${spec.display}|${spec.body}|${spec.mono || ''}` : 'native';
  if (signature === lastFontSignature) return;
  for (const key of fontRootKeys) root.style.removeProperty(key);
  if (!spec) {
    root.removeAttribute('data-das-font');
    lastFontSignature = signature;
    return;
  }
  root.setAttribute('data-das-font', spec.id);
  root.style.setProperty('--dsh-font-family-text-default', spec.body);
  root.style.setProperty('--dsw-font-family', spec.body);
  root.style.setProperty('--dsh-font-display', spec.display);
  root.style.setProperty('--dsw-font-family-brand', spec.display);
  if (spec.displayWeight) root.style.setProperty('--dsh-font-display-weight', String(spec.displayWeight));
  if (spec.mono) {
    root.style.setProperty('--dsh-font-family-code-default', spec.mono);
    root.style.setProperty('--dsh-font-family-code', spec.mono);
    root.style.setProperty('--ds-font-family-code', spec.mono);
  }
  lastFontSignature = signature;
}

function resetTheme() {
  const style = document.body.style;
  for (const key of appliedKeys) style.removeProperty(key);
  appliedKeys.clear();
  for (const prop of ['background-color', 'background-image', 'background-attachment', 'background-size', 'background-position', 'background-repeat']) {
    style.removeProperty(prop);
  }
  if (document.documentElement) document.documentElement.classList.remove(...schemeClasses);
  lastSignature = 'native:none';
}

function nativeDark() {
  return document.body.hasAttribute('data-ds-dark-theme');
}

function applyTheme(next) {
  const body = document.body;
  if (!body) return;
  const theme = themeById(next.theme);
  const scheme = theme.native ? (nativeDark() ? 'dark' : 'light') : theme.scheme;
  applyFont(theme, next.font || FONT_THEME);
  const signature = `${theme.id}:${next.scene}:${scheme}`;
  if (lastSignature === signature) return;
  if (theme.native && next.scene === 'none') {
    resetTheme();
    return;
  }
  if (document.documentElement) {
    document.documentElement.classList.remove(...schemeClasses);
    document.documentElement.classList.add(`dsh-as-scheme-${scheme}`);
  }
  const p = paletteFor(theme, scheme);
  const hasScene = next.scene !== 'none';
  const tokens = materialize(p, scheme, hasScene);
  for (const key of [...appliedKeys]) {
    if (!(key in tokens)) {
      body.style.removeProperty(key);
      appliedKeys.delete(key);
    }
  }
  for (const [key, value] of Object.entries(tokens)) {
    body.style.setProperty(key, value, 'important');
    appliedKeys.add(key);
  }
  body.style.setProperty('background-color', p.canvas, 'important');
  const bg = backgroundFor(next.scene, scheme, theme);
  body.style.setProperty('background-image', bg.image, 'important');
  body.style.setProperty('background-attachment', 'fixed', 'important');
  body.style.setProperty('background-size', bg.size, 'important');
  body.style.setProperty('background-position', bg.position, 'important');
  body.style.setProperty('background-repeat', bg.repeat, 'important');
  lastSignature = signature;
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const STYLES = `
html.dsh-as-scheme-light{color-scheme:light !important;}
html.dsh-as-scheme-dark{color-scheme:dark !important;}
html[data-das-font] :is(h1,h2,h3,h4,h5,h6,[class*="titleGroup"],[class*="brandName"]):not(.dsh-as-sheet *){font-family:var(--dsh-font-display)!important;}
html[data-das-font]:not([data-das-font="theme"]) :is(h1,h2,h3,h4,h5,h6,[class*="titleGroup"],[class*="brandName"]):not(.dsh-as-sheet *){font-weight:var(--dsh-font-display-weight)!important;}
.dsh-as-trigger{-webkit-app-region:no-drag;display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:1;cursor:pointer;transition:background .16s ease,color .16s ease;}
.dsh-as-trigger:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}
.dsh-as-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px;}
.dsh-as-trigger[data-rail="true"]{width:36px;margin:0 auto;padding:0;justify-content:center;}
.dsh-as-trigger svg{flex:none;}
.dsh-as-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;justify-content:flex-end;background:rgba(22,18,13,.44);animation:dshAsFade .2s ease both;}
.dsh-as-sheet{--as-paper:#F6F1E8;--as-ink:#29241E;--as-muted:#71675B;--as-line:rgba(48,38,26,.12);--as-accent:#2F5D51;--as-accent-deep:#23493F;--as-accent-soft:rgba(47,93,81,.10);position:relative;isolation:isolate;width:min(468px,100vw);height:100vh;height:100dvh;display:flex;flex-direction:column;color:var(--as-ink);background:radial-gradient(130% 52% at 100% 0%,rgba(232,187,128,.26) 0%,rgba(232,187,128,0) 58%),radial-gradient(95% 45% at 0% 100%,rgba(122,161,147,.16) 0%,rgba(122,161,147,0) 62%),var(--as-paper);box-shadow:-28px 0 90px rgba(18,13,9,.30);font-family:ui-sans-serif,"Segoe UI","Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif;font-size:13px;line-height:1.5;text-align:left;animation:dshAsSlide .3s cubic-bezier(.22,.8,.28,1) both;}
.dsh-as-sheet *,.dsh-as-sheet *::before,.dsh-as-sheet *::after{box-sizing:border-box;}
.dsh-as-sheet button{font-family:inherit;-webkit-app-region:no-drag;}
.dsh-as-sheet button:focus-visible{outline:2px solid var(--as-accent);outline-offset:2px;}
.dsh-as-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:26px 28px 14px;}
.dsh-as-kicker{display:flex;align-items:center;gap:7px;color:var(--as-accent);font-size:10px;font-weight:700;letter-spacing:.18em;line-height:1.4;}
.dsh-as-kicker::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 0 3px var(--as-accent-soft);}
.dsh-as-title{margin:8px 0 4px;font-family:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",Georgia,serif;font-size:29px;font-weight:700;letter-spacing:.03em;line-height:1.22;color:var(--as-ink);}
.dsh-as-tagline{margin:0;color:var(--as-muted);font-size:12.5px;line-height:1.6;}
.dsh-as-close{flex:none;width:36px;height:36px;margin-top:2px;display:grid;place-items:center;border:1px solid var(--as-line);border-radius:50%;background:rgba(255,255,255,.5);color:var(--as-ink);cursor:pointer;transition:background .16s ease,transform .16s ease;}
.dsh-as-close:hover{background:rgba(255,255,255,.9);transform:rotate(6deg);}
.dsh-as-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:4px 28px 20px;scrollbar-width:thin;scrollbar-color:rgba(60,48,35,.25) transparent;overscroll-behavior:contain;}
.dsh-as-scroll::-webkit-scrollbar{width:8px;}
.dsh-as-scroll::-webkit-scrollbar-thumb{background:rgba(60,48,35,.22);border-radius:8px;border:2px solid transparent;background-clip:padding-box;}
.dsh-as-live{margin-bottom:24px;}
.dsh-as-mini{position:relative;display:flex;height:156px;overflow:hidden;border-radius:16px;border:1px solid rgba(40,30,20,.16);background-size:cover;background-position:center;box-shadow:0 18px 36px -22px rgba(45,32,20,.45),0 2px 5px rgba(45,32,20,.08);transition:background-color .25s ease,color .25s ease;}
.dsh-as-mini-side{flex:0 0 98px;display:flex;flex-direction:column;gap:7px;padding:13px 11px;border-right:1px solid rgba(128,128,128,.15);transition:background-color .25s ease;}
.dsh-as-mini-brand{display:flex;align-items:center;gap:5px;font-size:9.5px;font-weight:700;letter-spacing:.03em;margin-bottom:5px;}
.dsh-as-mini-brand i{display:block;width:8px;height:8px;border-radius:2.5px;transition:background-color .25s ease;}
.dsh-as-mini-nav{display:flex;align-items:center;gap:5px;height:20px;padding:0 6px;border-radius:5px;font-size:8px;font-weight:500;white-space:nowrap;opacity:.9;}
.dsh-as-mini-nav i{display:block;width:8px;height:8px;border-radius:2px;flex:none;background:currentColor;opacity:.35;}
.dsh-as-mini-nav.is-active{font-weight:650;opacity:1;}
.dsh-as-mini-main{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;padding:14px 15px 12px;}
.dsh-as-mini-eyebrow{font-size:7.5px;font-weight:700;letter-spacing:.16em;line-height:1.4;opacity:.7;}
.dsh-as-mini-headline{margin:5px 0 0;font-family:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",Georgia,serif;font-size:17px;font-weight:700;line-height:1.42;letter-spacing:.02em;max-width:15em;}
.dsh-as-mini-row{display:flex;align-items:center;gap:7px;margin-top:auto;padding-top:8px;}
.dsh-as-mini-btn{display:inline-flex;align-items:center;height:23px;padding:0 10px;border-radius:7px;font-size:8px;font-weight:650;white-space:nowrap;transition:background-color .25s ease,color .25s ease;}
.dsh-as-mini-chip{display:inline-flex;align-items:center;height:23px;padding:0 8px;border-radius:7px;font-size:8px;font-weight:550;white-space:nowrap;border:1px solid transparent;transition:background-color .25s ease,border-color .25s ease;}
.dsh-as-mini-card{position:absolute;right:13px;top:13px;width:75px;height:45px;border-radius:8px;border:1px solid transparent;padding:7px 8px;box-shadow:0 4px 12px -6px rgba(30,22,15,.22);}
.dsh-as-mini-card b{display:block;width:28px;height:3px;border-radius:2px;opacity:.7;}
.dsh-as-mini-card span{display:block;height:3px;margin-top:5px;border-radius:2px;opacity:.28;}
.dsh-as-live-caption{display:flex;align-items:center;gap:8px;margin-top:10px;padding:0 2px;font-size:11px;color:var(--as-muted);}
.dsh-as-live-caption strong{min-width:0;color:var(--as-ink);font-weight:650;font-size:12px;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.dsh-as-live-caption .dsh-as-spacer{flex:1;}
.dsh-as-live-caption em{flex:none;font-style:normal;display:inline-flex;align-items:center;gap:4px;font-size:10px;color:var(--as-accent);font-weight:600;}
.dsh-as-live-caption em::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor;}
.dsh-as-section{margin-top:0;padding:0;}
.dsh-as-section+.dsh-as-section{margin-top:24px;padding-top:22px;border-top:1px solid var(--as-line);}
.dsh-as-section-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px;}
.dsh-as-section-title{margin:0;font-size:12.5px;font-weight:700;letter-spacing:.12em;color:var(--as-ink);}
.dsh-as-count{font-size:10.5px;color:var(--as-muted);letter-spacing:.02em;font-variant-numeric:tabular-nums;}
.dsh-as-theme-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 10px;}
.dsh-as-group-head{grid-column:1/-1;display:flex;align-items:center;gap:7px;min-width:0;padding:6px 2px 0;white-space:nowrap;}
.dsh-as-group-head:first-child{padding-top:0;}
.dsh-as-group-name{font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--as-accent-deep);}
.dsh-as-group-hint{font-size:9.5px;letter-spacing:.04em;color:var(--as-muted);opacity:.82;}
.dsh-as-group-head i{flex:1;height:1px;background:var(--as-line);}
.dsh-as-group-count{font-size:9.5px;color:var(--as-muted);font-variant-numeric:tabular-nums;letter-spacing:.02em;}
.dsh-as-theme-tile{display:block;width:100%;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:inherit;text-align:left;cursor:pointer;}
.dsh-as-theme-swatch{position:relative;display:block;height:83px;border-radius:12px;overflow:hidden;border:1px solid rgba(40,30,20,.14);box-shadow:0 2px 6px rgba(40,30,20,.07);transition:transform .18s ease,box-shadow .18s ease;}
.dsh-as-theme-tile:hover .dsh-as-theme-swatch{transform:translateY(-2px);box-shadow:0 10px 18px -10px rgba(40,30,20,.42),0 2px 6px rgba(40,30,20,.07);}
.dsh-as-theme-tile[aria-checked="true"] .dsh-as-theme-swatch{box-shadow:0 0 0 2px var(--as-paper),0 0 0 4px var(--as-accent),0 10px 18px -12px rgba(40,30,20,.5);}
.dsh-as-sw-side{position:absolute;left:0;top:0;bottom:0;width:31%;}
.dsh-as-sw-card{position:absolute;left:41%;right:10%;top:24%;height:44%;border-radius:6px;border:1px solid transparent;box-shadow:0 3px 8px -4px rgba(0,0,0,.18);}
.dsh-as-sw-dot{position:absolute;right:13%;bottom:15%;width:14px;height:14px;border-radius:50%;box-shadow:0 2px 5px rgba(0,0,0,.14);}
.dsh-as-sw-line{position:absolute;left:49%;top:38%;width:24%;height:3px;border-radius:2px;opacity:.6;}
.dsh-as-sw-line.short{left:49%;top:49%;width:15%;opacity:.32;}
.dsh-as-swatch-split{position:absolute;left:0;right:0;top:0;bottom:0;background:linear-gradient(135deg,#f6f4ee 0 49.5%,#17181b 49.5% 100%);}
.dsh-as-swatch-split::before,.dsh-as-swatch-split::after{content:"";position:absolute;top:20px;width:25%;height:5px;border-radius:3px;}
.dsh-as-swatch-split::before{left:9%;background:rgba(24,24,28,.75);box-shadow:0 11px 0 rgba(24,24,28,.18),0 22px 0 rgba(24,24,28,.12);}
.dsh-as-swatch-split::after{right:9%;background:rgba(250,250,252,.92);box-shadow:0 11px 0 rgba(250,250,252,.22),0 22px 0 rgba(250,250,252,.14);}
.dsh-as-check{position:absolute;top:7px;right:7px;width:19px;height:19px;display:grid;place-items:center;border-radius:50%;background:var(--as-accent);color:#F8F5EE;box-shadow:0 2px 5px rgba(20,15,10,.3);}
.dsh-as-theme-tile[aria-checked="true"] .dsh-as-theme-swatch .dsh-as-check{background:#2B4F45;}
.dsh-as-theme-meta{display:flex;flex-direction:column;gap:2px;margin-top:8px;padding:0 2px;min-width:0;}
.dsh-as-theme-name{font-size:12.5px;font-weight:650;line-height:1.4;letter-spacing:.04em;color:var(--as-ink);}
.dsh-as-theme-sub{font-size:10px;line-height:1.45;color:var(--as-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.dsh-as-scene-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 12px;}
.dsh-as-scene-tile{display:block;width:100%;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:inherit;text-align:left;cursor:pointer;}
.dsh-as-scene-thumb{position:relative;display:block;height:76px;border-radius:12px;overflow:hidden;border:1px solid rgba(40,30,20,.13);background-size:cover;background-position:center;box-shadow:0 2px 6px rgba(40,30,20,.07);transition:transform .18s ease,box-shadow .18s ease;}
.dsh-as-scene-tile:hover .dsh-as-scene-thumb{transform:translateY(-2px);box-shadow:0 10px 18px -10px rgba(40,30,20,.42),0 2px 6px rgba(40,30,20,.07);}
.dsh-as-scene-tile[aria-checked="true"] .dsh-as-scene-thumb{box-shadow:0 0 0 2px var(--as-paper),0 0 0 4px var(--as-accent),0 10px 18px -12px rgba(40,30,20,.5);}
.dsh-as-scene-none{position:absolute;inset:0;display:grid;place-items:center;opacity:.55;}
.dsh-as-scene-name-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:8px;padding:0 2px;}
.dsh-as-scene-name{font-size:12.5px;font-weight:650;letter-spacing:.06em;line-height:1.4;color:var(--as-ink);}
.dsh-as-scene-desc{font-size:10px;line-height:1.4;color:var(--as-muted);white-space:nowrap;}
.dsh-as-font-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.dsh-as-font-tile{position:relative;display:flex;align-items:center;gap:9px;width:100%;min-height:52px;padding:8px 32px 8px 9px;border:1px solid rgba(48,38,26,.12);border-radius:11px;background:rgba(255,253,249,.46);color:var(--as-ink);text-align:left;cursor:pointer;transition:background .16s ease,border-color .16s ease,box-shadow .16s ease;}
.dsh-as-font-tile:hover{background:rgba(255,253,249,.94);border-color:rgba(47,93,81,.32);}
.dsh-as-font-tile[aria-checked="true"]{border-color:var(--as-accent);background:rgba(255,253,249,.98);box-shadow:0 0 0 1px var(--as-accent);}
.dsh-as-font-sample{flex:none;width:37px;height:34px;display:grid;place-items:center;border-radius:8px;background:rgba(47,93,81,.08);color:var(--as-accent-deep);font-size:18px;line-height:1;letter-spacing:-.02em;white-space:nowrap;}
.dsh-as-font-tile[aria-checked="true"] .dsh-as-font-sample{background:var(--as-accent);color:#FBF8F1;}
.dsh-as-font-meta{display:flex;flex-direction:column;gap:2px;min-width:0;}
.dsh-as-font-name{font-size:12px;font-weight:650;line-height:1.4;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}
.dsh-as-font-desc{font-size:9.5px;line-height:1.4;color:var(--as-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}
.dsh-as-font-check{position:absolute;right:9px;top:50%;transform:translateY(-50%);display:grid;place-items:center;color:var(--as-accent);}
.dsh-as-note{margin-top:22px;padding:11px 13px;border-radius:11px;border:1px solid rgba(47,93,81,.14);background:rgba(47,93,81,.065);color:#4A5A51;font-size:11px;line-height:1.7;}
.dsh-as-note b{font-weight:650;color:#2F4E43;}
.dsh-as-foot{flex:none;display:flex;align-items:center;gap:10px;padding:14px 28px calc(18px + env(safe-area-inset-bottom));border-top:1px solid var(--as-line);background:rgba(247,243,236,.82);}
.dsh-as-reset{flex:none;height:40px;padding:0 18px;border-radius:11px;border:1px solid rgba(48,38,26,.17);background:rgba(255,255,255,.52);color:var(--as-ink);font-size:12.5px;font-weight:600;letter-spacing:.03em;cursor:pointer;transition:background .16s ease,border-color .16s ease;}
.dsh-as-reset:hover{background:rgba(255,255,255,.9);border-color:rgba(48,38,26,.26);}
.dsh-as-reset:disabled{opacity:.45;cursor:default;}
.dsh-as-done{flex:1 1 auto;height:40px;padding:0 18px;border:0;border-radius:11px;background:var(--as-accent);color:#FBF8F1;font-size:12.5px;font-weight:650;letter-spacing:.08em;cursor:pointer;box-shadow:0 8px 18px -10px rgba(28,57,48,.75);transition:background .16s ease,transform .16s ease,box-shadow .16s ease;}
.dsh-as-done:hover{background:var(--as-accent-deep);box-shadow:0 10px 22px -10px rgba(28,57,48,.8);}
.dsh-as-done:active{transform:translateY(1px);}
.dsh-as-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
@keyframes dshAsFade{from{opacity:0}to{opacity:1}}
@keyframes dshAsSlide{from{opacity:0;transform:translateX(34px)}to{opacity:1;transform:translateX(0)}}
@media (max-width:520px){
  .dsh-as-head{padding:22px 20px 12px;}
  .dsh-as-title{font-size:26px;}
  .dsh-as-scroll{padding:4px 20px 16px;}
  .dsh-as-foot{padding:12px 20px calc(16px + env(safe-area-inset-bottom));}
  .dsh-as-mini-side{flex-basis:88px;padding:12px 9px;}
  .dsh-as-mini-card{display:none;}
  .dsh-as-theme-grid{gap:11px 8px;}
  .dsh-as-theme-swatch{height:76px;}
  .dsh-as-font-grid{gap:8px;}
}
@media (prefers-reduced-motion:reduce){
  .dsh-as-overlay,.dsh-as-sheet{animation:none;}
  .dsh-as-trigger,.dsh-as-close,.dsh-as-theme-swatch,.dsh-as-theme-tile:hover .dsh-as-theme-swatch,.dsh-as-scene-thumb,.dsh-as-scene-tile:hover .dsh-as-scene-thumb,.dsh-as-font-tile,.dsh-as-done{transition:none;}
  .dsh-as-close:hover,.dsh-as-done:active{transform:none;}
}
`;

function ensureStyles() {
  let el = document.getElementById(STYLE_ID);
  if (!el) {
    el = document.createElement('style');
    el.id = STYLE_ID;
    el.setAttribute('data-dsh-plugin', 'appearance-studio');
    document.head.appendChild(el);
  }
  if (el.textContent !== STYLES) el.textContent = STYLES;
}

/* ------------------------------------------------------------------ */
/* React UI                                                            */
/* ------------------------------------------------------------------ */

function buildUi(React, ReactDOM) {
  const h = React.createElement;
  const { useEffect, useRef, useState } = React;
  const createPortal = ReactDOM.createPortal;

  const useStore = typeof React.useSyncExternalStore === 'function'
    ? (subscribe, getSnapshot) => React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    : (subscribe, getSnapshot) => {
        const [, force] = React.useReducer((n) => n + 1, 0);
        useEffect(() => subscribe(() => force()), [subscribe]);
        return getSnapshot();
      };

  function PaletteIcon({ size = 18 }) {
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
      h('path', { d: 'M12 3.2a8.8 8.8 0 1 0 0 17.6h1.35a2.05 2.05 0 0 0 0-4.1h-.72a1.85 1.85 0 0 1 0-3.7h3.25a4.05 4.05 0 0 0 4.05-4.05c0-3.25-3.95-5.75-7.93-5.75Z' }),
      h('circle', { cx: 8.1, cy: 10.2, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      h('circle', { cx: 11, cy: 7.3, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      h('circle', { cx: 14.6, cy: 8, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      h('circle', { cx: 6.5, cy: 13.6, r: 1.05, fill: 'currentColor', stroke: 'none' })
    );
  }

  function CloseIcon() {
    return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': 'true' },
      h('path', { d: 'M6 6l12 12M18 6 6 18' })
    );
  }

  function CheckIcon({ size = 12 }) {
    return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
      h('path', { d: 'M3.2 8.4 6.4 11.5 12.8 4.8' })
    );
  }

  function SlashIcon() {
    return h('svg', { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': 'true' },
      h('circle', { cx: 12, cy: 12, r: 8.3, opacity: 0.55 }),
      h('path', { d: 'M6.3 17.7 17.7 6.3' })
    );
  }

  function resolve(id, sceneId, fontId) {
    const theme = themeById(id);
    const scene = SCENES.find((item) => item.id === sceneId) || SCENES[0];
    const scheme = theme.native ? (nativeDark() ? 'dark' : 'light') : theme.scheme;
    const selectedFont = FONT_IDS.includes(fontId) ? fontId : FONT_THEME;
    return { theme, scene, scheme, palette: paletteFor(theme, scheme), fontId: selectedFont, font: fontFor(theme, selectedFont) };
  }

  function ThemeSwatch({ theme, checked }) {
    if (theme.preview === 'split') {
      return h('span', { className: 'dsh-as-theme-swatch', 'aria-hidden': 'true' },
        h('span', { className: 'dsh-as-swatch-split' }),
        checked ? h('span', { className: 'dsh-as-check' }, h(CheckIcon)) : null
      );
    }
    const [side, surface, accent] = theme.preview;
    const text = theme.palette.text;
    return h('span', { className: 'dsh-as-theme-swatch', 'aria-hidden': 'true', style: { backgroundColor: theme.palette.canvas } },
      h('span', { className: 'dsh-as-sw-side', style: { backgroundColor: side } }),
      h('span', { className: 'dsh-as-sw-card', style: { backgroundColor: surface, borderColor: tint(text, 0.1) } }),
      h('span', { className: 'dsh-as-sw-line', style: { backgroundColor: text } }),
      h('span', { className: 'dsh-as-sw-line short', style: { backgroundColor: text } }),
      h('span', { className: 'dsh-as-sw-dot', style: { backgroundColor: accent } }),
      checked ? h('span', { className: 'dsh-as-check' }, h(CheckIcon)) : null
    );
  }

  function MiniPreview({ theme, scene, scheme, palette, font }) {
    const bg = backgroundFor(scene.id, scheme, theme);
    const cardText = palette.text;
    const hasScene = scene.id !== 'none';
    const surface = (key) => rgba(palette[key], hasScene ? 0.94 : 1);
    return h('div', {
      className: 'dsh-as-mini',
      'aria-hidden': 'true',
      style: { backgroundColor: palette.canvas, backgroundImage: bg.image, backgroundSize: bg.size, backgroundPosition: bg.position, backgroundRepeat: bg.repeat, color: palette.text, ...(font ? { fontFamily: font.body } : {}) },
    },
      h('div', { className: 'dsh-as-mini-side', style: { backgroundColor: hasScene ? rgba(palette.sidebar, 0.78) : palette.sidebar } },
        h('span', { className: 'dsh-as-mini-brand' }, h('i', { style: { backgroundColor: palette.accent } }), 'DSH'),
        h('span', { className: 'dsh-as-mini-nav is-active', style: { backgroundColor: tint(palette.accent, 0.18) } }, h('i'), '今日工作台'),
        h('span', { className: 'dsh-as-mini-nav' }, h('i'), '会话收藏'),
        h('span', { className: 'dsh-as-mini-nav' }, h('i'), '知识与资料')
      ),
      h('div', { className: 'dsh-as-mini-main' },
        h('span', { className: 'dsh-as-mini-eyebrow', style: { color: mix(palette.text, palette.canvas, 0.72), ...(font && font.mono ? { fontFamily: font.mono } : {}) } }, 'TODAY · 09:41'),
        h('div', { className: 'dsh-as-mini-headline', style: { color: cardText, ...(font ? { fontFamily: font.display } : {}), ...(font && font.displayWeight ? { fontWeight: font.displayWeight } : {}) } }, '把灵感，铺满每个工作日。'),
        h('div', { className: 'dsh-as-mini-card', style: { backgroundColor: surface('surface'), borderColor: tint(palette.text, 0.12) } },
          h('b', { style: { backgroundColor: palette.accent } }),
          h('span', { style: { backgroundColor: palette.text } }),
          h('span', { style: { backgroundColor: palette.text } })
        ),
        h('div', { className: 'dsh-as-mini-row' },
          h('span', { className: 'dsh-as-mini-btn', style: { backgroundColor: palette.accent, color: palette.onAccent } }, '开始新对话'),
          h('span', { className: 'dsh-as-mini-chip', style: { backgroundColor: tint(palette.accent, 0.11), borderColor: tint(palette.accent, 0.24), color: palette.text } }, '继续上次')
        )
      )
    );
  }

  function SceneThumb({ scene, scheme, theme, palette }) {
    if (scene.id === 'none') {
      return h('span', { className: 'dsh-as-scene-thumb', 'aria-hidden': 'true', style: { backgroundColor: palette.canvas } },
        h('span', { className: 'dsh-as-scene-none', style: { color: palette.text } }, h(SlashIcon))
      );
    }
    const bg = backgroundFor(scene.id, scheme, theme);
    return h('span', { className: 'dsh-as-scene-thumb', 'aria-hidden': 'true', style: { backgroundColor: palette.canvas, backgroundImage: bg.image, backgroundSize: bg.size, backgroundPosition: bg.position, backgroundRepeat: bg.repeat } });
  }

  function Drawer({ state, onClose }) {
    const { theme, scene, scheme, palette, fontId, font } = resolve(state.theme, state.scene, state.font);
    const sheetRef = useRef(null);
    const [announcement, setAnnouncement] = useState('');

    useEffect(() => {
      const previouslyFocused = document.activeElement;
      const onKey = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onClose();
          return;
        }
        if (event.key !== 'Tab' || !sheetRef.current) return;
        const nodes = [...sheetRef.current.querySelectorAll('button:not([disabled])')];
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !sheetRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !sheetRef.current.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      };
      document.addEventListener('keydown', onKey, true);
      const frame = window.requestAnimationFrame(() => {
        const closeButton = sheetRef.current && sheetRef.current.querySelector('.dsh-as-close');
        if (closeButton) closeButton.focus();
      });
      return () => {
        document.removeEventListener('keydown', onKey, true);
        window.cancelAnimationFrame(frame);
        if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
          try { previouslyFocused.focus(); } catch (_error) { /* element vanished */ }
        }
      };
    }, [onClose]);

    const chooseTheme = (id) => {
      const before = theme.id;
      store.choose({ theme: id });
      const picked = THEMES.find((item) => item.id === id);
      if (picked) setAnnouncement(`主题已切换为 ${picked.name}`);
      if (before === id) return;
    };
    const chooseScene = (id) => {
      store.choose({ scene: id });
      const picked = SCENES.find((item) => item.id === id);
      if (picked) setAnnouncement(`背景已切换为 ${picked.name}`);
    };
    const chooseFont = (id) => {
      store.choose({ font: id });
      const picked = FONT_BY_ID.get(id);
      if (picked) setAnnouncement(`字体已切换为 ${picked.name}`);
    };
    const onRadioKeyDown = (event, group, ids, currentId, choose) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: Infinity, End: -Infinity };
      if (!(event.key in keys)) return;
      event.preventDefault();
      const current = ids.indexOf(currentId);
      const step = keys[event.key];
      const nextIndex = step === Infinity ? 0 : step === -Infinity ? ids.length - 1 : (current + step + ids.length) % ids.length;
      const nextId = ids[nextIndex];
      choose(nextId);
      window.requestAnimationFrame(() => {
        const target = sheetRef.current && sheetRef.current.querySelector(`[data-${group}="${nextId}"]`);
        if (target) target.focus();
      });
    };
    const resetAll = () => {
      store.reset();
      setAnnouncement('已恢复原生外观');
    };
    const isNative = theme.native === true && scene.id === 'none' && fontId === FONT_THEME;
    const themeCount = SCENES.length - 1;
    const sourceVersion = PRESENTATION_CATALOG.sourceVersion && PRESENTATION_CATALOG.sourceVersion !== 'unknown'
      ? ` ${PRESENTATION_CATALOG.sourceVersion}`
      : '';
    const themeGroups = [
      { key: 'light', label: '明亮投影', hint: '纸面 · 日光 · 出版', items: THEMES.filter((item) => !item.dark) },
      { key: 'dark', label: '沉浸舞台', hint: '墨色 · 聚光 · 舞台', items: THEMES.filter((item) => item.dark) },
    ].filter((group) => group.items.length > 0);
    const themeIds = THEMES.map((item) => item.id);

    const header = h('header', { className: 'dsh-as-head' },
      h('div', null,
        h('div', { className: 'dsh-as-kicker' }, 'APPEARANCE STUDIO'),
        h('h2', { className: 'dsh-as-title', id: 'dsh-as-title' }, '外观工坊'),
        h('p', { className: 'dsh-as-tagline' }, `演示同源 · 更多选择：${THEMES.length} 套配色 · ${themeCount} 种纹理 · ${FONT_OPTIONS.length} 种字体。`)
      ),
      h('button', { type: 'button', className: 'dsh-as-close', 'aria-label': '关闭外观工坊', onClick: onClose }, h(CloseIcon))
    );

    const live = h('div', { className: 'dsh-as-live' },
      h(MiniPreview, { theme, scene, scheme, palette, font }),
      h('div', { className: 'dsh-as-live-caption' },
        h('span', null, '当前搭配'),
        h('strong', null, `${theme.name} · ${scene.name} · ${fontId === FONT_THEME && theme.native ? 'DSH 原生字体' : font.name}`),
        h('span', { className: 'dsh-as-spacer' }),
        h('em', null, '已应用')
      )
    );

    const themeSection = h('section', { className: 'dsh-as-section', 'aria-labelledby': 'dsh-as-theme-label' },
      h('div', { className: 'dsh-as-section-head' },
        h('h3', { className: 'dsh-as-section-title', id: 'dsh-as-theme-label' }, '主题'),
        h('span', { className: 'dsh-as-count' }, `${THEMES.length} 套大师配色`)
      ),
      h('div', { className: 'dsh-as-theme-grid', role: 'radiogroup', 'aria-labelledby': 'dsh-as-theme-label' },
        themeGroups.flatMap((group) => [
          h('div', { key: `group-${group.key}`, className: 'dsh-as-group-head', 'data-theme-group': group.key },
            h('span', { className: 'dsh-as-group-name' }, group.label),
            h('span', { className: 'dsh-as-group-hint' }, group.hint),
            h('i', { 'aria-hidden': 'true' }),
            h('span', { className: 'dsh-as-group-count' }, `${group.items.length} 套`)
          ),
          ...group.items.map((item) => {
            const checked = item.id === theme.id;
            return h('button', {
              key: item.id, type: 'button', role: 'radio', 'aria-checked': checked ? 'true' : 'false',
              tabIndex: checked ? 0 : -1, className: 'dsh-as-theme-tile',
              title: `${item.name} · ${item.englishName}｜${item.subtitle}｜适合：${item.bestFor}`,
              'data-theme': item.id, onClick: () => chooseTheme(item.id),
              onKeyDown: (event) => onRadioKeyDown(event, 'theme', themeIds, theme.id, chooseTheme),
            },
              h(ThemeSwatch, { theme: item, checked }),
              h('span', { className: 'dsh-as-theme-meta' },
                h('span', { className: 'dsh-as-theme-name' }, item.name),
                h('span', { className: 'dsh-as-theme-sub' }, item.subtitle)
              )
            );
          }),
        ])
      )
    );

    const sceneSection = h('section', { className: 'dsh-as-section', 'aria-labelledby': 'dsh-as-scene-label' },
      h('div', { className: 'dsh-as-section-head' },
        h('h3', { className: 'dsh-as-section-title', id: 'dsh-as-scene-label' }, '背景'),
        h('span', { className: 'dsh-as-count' }, `${themeCount} 种纹理 · 随主题适配`)
      ),
      h('div', { className: 'dsh-as-scene-grid', role: 'radiogroup', 'aria-labelledby': 'dsh-as-scene-label' },
        SCENES.map((item) => {
          const checked = item.id === scene.id;
          return h('button', {
            key: item.id, type: 'button', role: 'radio', 'aria-checked': checked ? 'true' : 'false',
            tabIndex: checked ? 0 : -1, className: 'dsh-as-scene-tile',
            'data-scene': item.id, onClick: () => chooseScene(item.id),
            onKeyDown: (event) => onRadioKeyDown(event, 'scene', SCENES.map((entry) => entry.id), scene.id, chooseScene),
          },
            h('span', { style: { position: 'relative', display: 'block' } },
              h(SceneThumb, { scene: item, scheme, theme, palette }),
              checked ? h('span', { className: 'dsh-as-check', 'aria-hidden': 'true' }, h(CheckIcon)) : null
            ),
            h('span', { className: 'dsh-as-scene-name-row' },
              h('span', { className: 'dsh-as-scene-name' }, item.name),
              h('span', { className: 'dsh-as-scene-desc' }, item.description)
            )
          );
        })
      )
    );

    const fontSection = h('section', { className: 'dsh-as-section', 'aria-labelledby': 'dsh-as-font-label' },
      h('div', { className: 'dsh-as-section-head' },
        h('h3', { className: 'dsh-as-section-title', id: 'dsh-as-font-label' }, '字体'),
        h('span', { className: 'dsh-as-count' }, `${FONT_OPTIONS.length} 种选择 · ${PRESENTATION_FONTS.length + 1} 演示同源 + ${EXTRA_FONT_OPTIONS.length} 更多`)
      ),
      h('div', { className: 'dsh-as-font-grid', role: 'radiogroup', 'aria-labelledby': 'dsh-as-font-label' },
        FONT_OPTIONS.map((item) => {
          const checked = item.id === fontId;
          const sample = item.id === FONT_THEME ? font : item;
          const hint = item.id === FONT_THEME
            ? (theme.native ? 'DSH 原生字体' : (THEME_FONT_HINTS[theme.fontKey] || '随主题切换'))
            : item.source === 'extra' ? extraFontHint(item) : 'dsh-ppt 同源搭配';
          const title = item.id === FONT_THEME
            ? '主题原配｜跟随当前主题的演示字体'
            : item.source === 'extra' ? `${item.name}｜${item.description}` : `${item.name}｜与演示文稿 dsh-ppt 同源的字体搭配`;
          return h('button', {
            key: item.id, type: 'button', role: 'radio', 'aria-checked': checked ? 'true' : 'false',
            tabIndex: checked ? 0 : -1, className: 'dsh-as-font-tile',
            title,
            'data-font': item.id, 'data-font-source': item.source, onClick: () => chooseFont(item.id),
            onKeyDown: (event) => onRadioKeyDown(event, 'font', FONT_IDS, fontId, chooseFont),
          },
            h('span', { className: 'dsh-as-font-sample', 'aria-hidden': 'true', style: { ...(sample ? { fontFamily: sample.display } : {}), ...(sample && sample.displayWeight ? { fontWeight: sample.displayWeight } : {}) } }, 'Aa'),
            h('span', { className: 'dsh-as-font-meta' },
              h('span', { className: 'dsh-as-font-name' }, item.name),
              h('span', { className: 'dsh-as-font-desc' }, hint)
            ),
            checked ? h('span', { className: 'dsh-as-font-check', 'aria-hidden': 'true' }, h(CheckIcon, { size: 11 })) : null
          );
        })
      )
    );

    const note = h('div', { className: 'dsh-as-note' },
      h('b', null, '选择即生效，也会自动保存。'),
      ` 配色、纹理与演示字体取自本机演示文稿 dsh-ppt${sourceVersion}；另加入苹果 SF Pro、微软雅黑与京华老宋体。字体调用系统已安装的字形，未安装或缺字时自动回退，不会下载或安装字体。想回到 DSH 原本的样子，点「恢复原生」即可。`
    );

    return createPortal(
      h('div', { className: 'dsh-as-overlay', onPointerDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('aside', { className: 'dsh-as-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dsh-as-title', ref: sheetRef },
          header,
          h('div', { className: 'dsh-as-scroll' }, live, themeSection, fontSection, sceneSection, note),
          h('footer', { className: 'dsh-as-foot' },
            h('button', { type: 'button', className: 'dsh-as-reset', onClick: resetAll, disabled: isNative, 'data-action': 'reset' }, '恢复原生'),
            h('button', { type: 'button', className: 'dsh-as-done', onClick: onClose, 'data-action': 'done' }, '完成')
          ),
          h('span', { className: 'dsh-as-sr', role: 'status', 'aria-live': 'polite' }, announcement)
        )
      ),
      document.body
    );
  }

  function AppearanceStudio(props) {
    const [open, setOpen] = useState(false);
    const current = useStore(store.subscribe, store.getSnapshot);
    const close = React.useCallback(() => setOpen(false), []);
    const wide = !props || props.wide !== false;
    return h(React.Fragment, null,
      h('button', {
        type: 'button', className: 'dsh-as-trigger', title: '外观 · 主题、字体与背景', 'aria-label': '打开外观工坊，选择主题、字体与背景',
        'aria-haspopup': 'dialog', 'aria-expanded': open ? 'true' : 'false',
        'data-rail': wide ? 'false' : 'true',
        onClick: () => { ensureStyles(); setOpen(true); },
      }, h(PaletteIcon, null), wide ? h('span', null, '外观') : null),
      open ? h(Drawer, { state: current, onClose: close }) : null
    );
  }

  return { AppearanceStudio };
}

/* ------------------------------------------------------------------ */
/* Cordis client entry                                                 */
/* ------------------------------------------------------------------ */

export const inject = ['slots'];

export function apply(ctx) {
  ensureStyles();
  applyTheme(state);
  if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(() => {
      if (themeById(state.theme).native) applyTheme(state);
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    ctx.on('dispose', () => observer.disconnect());
  }
  const React = require('react');
  const ReactDOM = require('react-dom');
  const ui = buildUi(React, ReactDOM);
  ctx.slots.inject('sidebar.footer.action', () =>
    ctx.slots.register({
      name: 'sidebar.footer.action',
      id: 'dsh-appearance-studio',
      inject: () => ({}),
    }, ui.AppearanceStudio)
  );
}

export const __test__ = { THEMES, SCENES, NATIVE, PRESENTATION_FONTS, EXTRA_FONT_OPTIONS, FONT_IDS, FONT_OPTIONS, fontFor, materialize, paletteFor, backgroundFor, rgbTuple, contrast, mix, STORAGE_KEY };
