import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Each variant uses the same colors on the live grid and its legend.
const themes = {
  light: {
    source: 'github-snake.svg',
    panel: '#f8fbfa', bar: '#e9f1ee', plot: '#f0f6f4', line: '#bed0ca',
    text: '#142720', muted: '#4b635c', accent: '#14643d',
    snake: '#713ac2', head: '#5b259e', eye: '#ffffff',
    cells: ['#dde8e3', '#a0d9ba', '#58b889', '#278257', '#14643d'],
  },
  dark: {
    source: 'github-snake-dark.svg',
    panel: '#0d1117', bar: '#161b22', plot: '#10171e', line: '#293640',
    text: '#edf4f7', muted: '#a9bac6', accent: '#78e5a1',
    snake: '#ae83f1', head: '#d5baff', eye: '#201235',
    cells: ['#25323a', '#1d654a', '#2b9868', '#51c990', '#89f1b7'],
  },
};

function frameChart(source, theme) {
  const content = source.trim().match(/^<svg\b[^>]*>([\s\S]*)<\/svg>$/)?.[1];
  if (!content) throw new Error('Expected the contribution generator to return an SVG');

  const colors = theme.cells.map((color, level) => '--c' + level + ':' + color);
  const plotStyle = [...colors, '--ce:' + theme.cells[0], '--cb:transparent', '--cs:' + theme.snake].join(';');
  const swatches = theme.cells.map((color, level) =>
    '<rect x="' + (743 + 18 * level) + '" y="209" width="13" height="13" rx="3" fill="' + color + '"/>'
  ).join('\n    ');

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="237" viewBox="0 0 900 237" role="img" aria-labelledby="title description">',
    '  <title id="title">Papan kontribusi GitHub</title>',
    '  <desc id="description">Aktivitas GitHub setahun terakhir dengan animasi ular. Warna hijau yang lebih kuat menandai hari yang lebih aktif.</desc>',
    '  <rect x="1" y="1" width="898" height="235" rx="12" fill="' + theme.panel + '" stroke="' + theme.line + '"/>',
    '  <rect x="2" y="12" width="3" height="213" rx="2" fill="' + theme.accent + '"/>',
    '  <rect x="6" y="2" width="892" height="29" rx="8" fill="' + theme.bar + '"/>',
    '  <path d="M6 31H898 M26 194H874" stroke="' + theme.line + '"/>',
    '  <circle cx="23" cy="16" r="4.6" fill="#f36b68"/>',
    '  <circle cx="39" cy="16" r="4.6" fill="#e6b94f"/>',
    '  <circle cx="55" cy="16" r="4.6" fill="#55c877"/>',
    '  <rect x="24" y="72" width="852" height="110" rx="8" fill="' + theme.plot + '"/>',
    '  <g font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">',
    '    <text x="73" y="20" fill="' + theme.muted + '" font-size="12">~/github — aktivitas</text>',
    '    <text x="26" y="58" fill="' + theme.text + '" font-size="19" font-weight="750">Papan kontribusi</text>',
    '    <text x="874" y="58" text-anchor="end" fill="' + theme.muted + '" font-size="13">12 bulan terakhir</text>',
    '    <circle cx="32" cy="216" r="4.5" fill="' + theme.snake + '"/>',
    '    <text x="46" y="220" fill="' + theme.muted + '" font-size="13">Ular kontribusi</text>',
    '    <text x="731" y="220" text-anchor="end" fill="' + theme.muted + '" font-size="13">Sedikit</text>',
    '    ' + swatches,
    '    <text x="874" y="220" text-anchor="end" fill="' + theme.muted + '" font-size="13">Banyak</text>',
    '  </g>',
    '  <svg class="contribution-plot" x="32" y="71" width="836" height="112" viewBox="-4 -4 856 120" overflow="hidden" style="' + plotStyle + '">',
    '    ' + content,
    '    <style>',
    '      .contribution-plot .s { stroke: ' + theme.eye + '; stroke-opacity: 0.22; stroke-width: 1; }',
    '      .contribution-plot .s0 { fill: ' + theme.head + '; stroke-opacity: 0.55; }',
    '      .contribution-plot .s2 { opacity: 0.86; }',
    '      .contribution-plot .s3 { opacity: 0.72; }',
    '      @media (prefers-reduced-motion: reduce) {',
    '        .contribution-plot .c { animation: none !important; }',
    '        .contribution-plot .s { display: none; }',
    '      }',
    '    </style>',
    '  </svg>',
    '</svg>',
    '',
  ].join('\n');
}

const directory = process.argv[2] ?? 'dist';
for (const [mode, theme] of Object.entries(themes)) {
  const source = await readFile(join(directory, theme.source), 'utf8');
  await writeFile(join(directory, 'contributions-' + mode + '.svg'), frameChart(source, theme));
}
