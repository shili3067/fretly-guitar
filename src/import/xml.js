// 极简 XML 解析/序列化：只为解析曲谱 SVG（浏览器和 Node 都能用，不依赖 DOM）。
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = text => text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (match, code) => {
  if (code[0] === '#') return String.fromCodePoint(code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1)));
  return ENTITIES[code] ?? match;
});
const encode = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function parseXml(source) {
  const root = { tag: '#root', attrs: {}, children: [], text: '' };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([\w:-]+)\s*>|<([\w:-]+)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g;
  let match;
  while ((match = re.exec(source))) {
    const [, close, open, attrText, selfClose, text] = match;
    const top = stack[stack.length - 1];
    if (close) {
      while (stack.length > 1 && stack.pop().tag !== close) { /* 容忍不配对 */ }
    } else if (open) {
      const attrs = {};
      for (const [, name, , v1, v2, v3] of attrText.matchAll(/([\w:-]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
        attrs[name] = decode(v1 ?? v2 ?? v3 ?? '');
      }
      const node = { tag: open, attrs, children: [], text: '' };
      top.children.push(node);
      if (!selfClose) stack.push(node);
    } else if (text !== undefined) {
      top.text += decode(text);
    }
  }
  return root.children.length === 1 ? root.children[0] : root;
}

export function serialize(node) {
  const attrs = Object.entries(node.attrs).map(([k, v]) => ` ${k}="${encode(v)}"`).join('');
  const inner = encode(node.text ?? '') + node.children.map(serialize).join('');
  return `<${node.tag}${attrs}>${inner}</${node.tag}>`;
}

export function* walk(node) {
  yield node;
  for (const child of node.children) yield* walk(child);
}
