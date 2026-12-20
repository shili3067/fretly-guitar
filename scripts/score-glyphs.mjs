import { readFileSync } from 'node:fs';

// SVG 作为 <image> 加载时不能继承页面字体。直接使用 alphaTab 附带的
// Bravura 字形轮廓，保留原 SVG 的坐标、颜色和字号比例。
export function scoreGlyphs() {
  const font = readFileSync(new URL('../node_modules/@coderline/alphatab/dist/font/Bravura.svg', import.meta.url), 'utf8');
  const glyphs = new Map();
  for (const [, hex, width, path] of font.matchAll(/unicode="&#x([\da-f]+);" horiz-adv-x="(\d+)"\s+d="([^"]+)"/gi)) {
    glyphs.set(String.fromCodePoint(parseInt(hex, 16)), { width: Number(width), path });
  }
  return svg => svg.replace(/<text\b([^>]*)>([\ue000-\uf8ff]+)<\/text>/g, (original, attrs, chars) => {
    const symbols = Array.from(chars, char => glyphs.get(char));
    if (symbols.some(s => !s)) return original;
    const attr = name => attrs.match(new RegExp('\\b' + name + '="([^"]+)"'))?.[1];
    const size = Number(attrs.match(/font-size:\s*([.\d]+)%/)?.[1] ?? 100);
    const scale = 16 * size / 100000;
    const width = symbols.reduce((total, s) => total + s.width, 0);
    let x = attr('text-anchor') === 'middle' ? -width / 2 : 0;
    const paths = symbols.map(symbol => {
      const offset = x;
      x += symbol.width;
      return `<path transform="translate(${offset} 0)" d="${symbol.path}"/>`;
    });
    return `<g transform="translate(${attr('x') ?? 0} ${attr('y') ?? 0}) scale(${scale} ${-scale})" fill="${attr('fill') ?? '#000000'}" stroke="none">${paths.join('')}</g>`;
  });
}

export function tabImages() {
  const outline = scoreGlyphs();
  let build;
  return {
    name: 'fretly-tab-images',
    enforce: 'pre',
    configResolved(config) { build = config.command === 'build'; },
    load(id) {
      if (!id.endsWith('.svg?fretly-tab')) return;
      const file = id.split('?')[0];
      const source = outline(readFileSync(file, 'utf8'));
      if (!build) return `export default "data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}"`;
      const ref = this.emitFile({ type: 'asset', name: file.split('/').pop(), source });
      return `export default import.meta.ROLLUP_FILE_URL_${ref}`;
    },
  };
}
