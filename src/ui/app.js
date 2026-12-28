/**
 * BabelCodec UI entry — offline local bundle.
 * Inflates zlib-compressed application source from local app-z* modules.
 * No CDN or network required at startup.
 */
import { b64 as b0 } from './app-z0.js';
import { b64 as b1 } from './app-z1.js';
import { b64 as b2 } from './app-z2.js';

function b64ToU8(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function inflateZlib(u8) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream not available');
  }
  const ds = new DecompressionStream('deflate');
  const stream = new Blob([u8]).stream().pipeThrough(ds);
  const ab = await new Response(stream).arrayBuffer();
  return new TextDecoder().decode(ab);
}

const base = import.meta.url;
function rewriteImports(src) {
  return src.replace(/from\s+(['"])([^'"]+)\1/g, (match, q, spec) => {
    if (/^(https?:|data:|blob:)/i.test(spec)) return match;
    try { return 'from ' + q + new URL(spec, base).href + q; }
    catch { return match; }
  });
}

const bytes = b64ToU8(b0 + b1 + b2);
const source = await inflateZlib(bytes);
const code = rewriteImports(source);
const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
import(url).catch((err) => {
  console.error('BabelCodec failed to load local application module', err);
  const d = document.getElementById('diagnostics');
  if (d) {
    d.textContent = 'Application failed to start. See console for details.';
    d.className = 'diagnostics diag-err';
  }
});
