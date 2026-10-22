// Structural markup comparison shared by the React parity tests
// (tools/react.test.tsx) and the React docs build (tools/docs-react.tsx):
// a token stream with sorted attributes and collapsed text, so attribute
// order and whitespace don't matter but every element, attribute, and word
// does.
import { decodeHTML } from "entities";

const VOID = new Set(["img", "input", "br", "hr", "meta", "link", "source", "col", "wbr"]);

/** Structural token stream: sorted attributes, collapsed text, no comments. */
export type Drop = { pairs?: string[]; names?: string[]; invokerType?: boolean };
export function normalize(html: string, drop: Drop = {}): string[] {
  html = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const tokens: string[] = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
  for (const [, close, name, attrs = "", selfClose, text] of html.matchAll(re)) {
    if (text !== undefined) {
      const t = decodeHTML(text).replace(/\s+/g, " ").trim();
      if (t) tokens.push(`#${t}`);
      continue;
    }
    if (close) {
      if (!VOID.has(name)) tokens.push(`</${name}>`);
      continue;
    }
    const pairs = [...attrs.matchAll(/([^\s=]+)(?:="([^"]*)")?/g)].map(([, key, v = ""]) => {
      const k = key.toLowerCase(); // HTML attribute names are case-insensitive (dateTime)
      v = decodeHTML(v);
      if (k === "style") v = v.replace(/\s*([:;])\s*/g, "$1").replace(/;$/, "");
      if (k === "popover" && v === "") v = "auto"; // the empty keyword is auto, per spec
      return `${k}=${JSON.stringify(v)}`;
    }).filter((pair, _, all) => {
      if (drop.pairs?.includes(pair)) return false;
      if (drop.names?.includes(pair.slice(0, pair.indexOf("=")))) return false;
      const invoker = all.some((a) => a.startsWith("popovertarget=") || a.startsWith("commandfor="));
      return !(drop.invokerType && invoker && pair === 'type="button"');
    });
    tokens.push(`<${name} ${pairs.sort().join(" ")}>`);
    if (selfClose && !VOID.has(name)) tokens.push(`</${name}>`);
  }
  return tokens;
}

