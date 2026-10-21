// 由单一 seed 生成 M3 角色 token（light + dark），输出 static/tokens.css
// 用法: node gen_tokens.js '#8C3A26'
const fs = require('fs');
const path = require('path');
const mc = require('@material/material-color-utilities');

const seedHex = process.argv[2] || '#8C3A26';
const theme = mc.themeFromSourceColor(mc.argbFromHex(seedHex));
const { light, dark } = theme.schemes;
const neutral = theme.palettes.neutral;

const hex = (argb) => '#' + (argb & 0xffffff).toString(16).padStart(6, '0');

// M3.1 surface container 层级：由 neutral tonal palette 直接取 tone
const EXTRA = {
  light: {
    surfaceDim: neutral.tone(87),
    surfaceBright: neutral.tone(98),
    surfaceContainerLowest: neutral.tone(100),
    surfaceContainerLow: neutral.tone(96),
    surfaceContainer: neutral.tone(94),
    surfaceContainerHigh: neutral.tone(92),
    surfaceContainerHighest: neutral.tone(90),
  },
  dark: {
    surfaceDim: neutral.tone(6),
    surfaceBright: neutral.tone(24),
    surfaceContainerLowest: neutral.tone(4),
    surfaceContainerLow: neutral.tone(10),
    surfaceContainer: neutral.tone(12),
    surfaceContainerHigh: neutral.tone(17),
    surfaceContainerHighest: neutral.tone(22),
  },
};

const ROLES = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer',
  'error', 'onError', 'errorContainer', 'onErrorContainer',
  'surface', 'onSurface', 'surfaceVariant', 'onSurfaceVariant',
  'outline', 'outlineVariant', 'inverseSurface', 'inverseOnSurface', 'inversePrimary',
  'shadow', 'scrim',
];

function block(scheme, extra) {
  const json = scheme.toJSON();
  const lines = [];
  for (const r of ROLES) {
    if (json[r] === undefined) continue;
    const kebab = r.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    lines.push(`  --md-sys-color-${kebab}: ${hex(json[r])};`);
  }
  for (const [k, v] of Object.entries(extra)) {
    const kebab = k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    lines.push(`  --md-sys-color-${kebab}: ${hex(v)};`);
  }
  return lines.join('\n');
}

const css = `/* 自动生成：node gen_tokens.js ${seedHex}（seed 由 material-color-utilities 展开，勿手改） */
:root {
${block(light, EXTRA.light)}
  color-scheme: light;
}

.dark {
${block(dark, EXTRA.dark)}
  color-scheme: dark;
}
`;

fs.mkdirSync(path.join(__dirname, 'static'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'static', 'tokens.css'), css);
console.log('seed', seedHex, '-> static/tokens.css');
