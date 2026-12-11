/**
 * Symbol decode: text scrambles through maths glyphs and resolves left to right.
 * Works on the element's text nodes, so markup inside it (spans, links) is kept,
 * and every node ends with exactly its original text.
 */

export const MATH_GLYPHS = "∑∫∂π∞√θλΔ≈∇∮φΩ±×÷≠≤≥∝∀∃01";

const running = new WeakMap<Element, () => void>();

export function decode(el: HTMLElement, { duration = 700, glyphs = MATH_GLYPHS } = {}) {
  running.get(el)?.();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; text: string }[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n as Text;
    if (t.nodeValue && t.nodeValue.trim()) nodes.push({ node: t, text: t.nodeValue });
  }
  const total = nodes.reduce((s, n) => s + n.text.length, 0);
  if (!total) return;
  if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.textContent ?? "");

  const start = performance.now();
  let raf = 0;
  let frame = 0;
  const restore = () => nodes.forEach(({ node, text }) => (node.nodeValue = text));
  const stop = () => {
    cancelAnimationFrame(raf);
    restore();
    running.delete(el);
  };
  running.set(el, stop);

  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    // Characters before `resolved` are final; a few after it are scrambled, the rest wait.
    const resolved = Math.floor(p * p * total * 1.05);
    if (frame++ % 2 === 0) {
      let i = 0;
      for (const { node, text } of nodes) {
        let out = "";
        for (const ch of text) {
          if (i < resolved || ch === " ") out += ch;
          else if (i < resolved + 6 + total * 0.25) out += glyphs[(Math.random() * glyphs.length) | 0];
          else out += ch;
          i++;
        }
        node.nodeValue = out;
      }
    }
    if (p < 1) raf = requestAnimationFrame(tick);
    else stop();
  };
  raf = requestAnimationFrame(tick);
}
