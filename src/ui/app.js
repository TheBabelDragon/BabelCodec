/**
 * BabelCodec UI entry — offline local bundle.
 * Reassembles segmented source (app-seg-*.js) into a blob module so the
 * full application ships without CDN and stays under commit size limits.
 * Relative imports are rewritten against this file's URL.
 */
import { s as s0 } from './app-seg-0.js';
import { s as s1 } from './app-seg-1.js';
import { s as s2 } from './app-seg-2.js';
import { s as s3 } from './app-seg-3.js';
import { s as s4 } from './app-seg-4.js';
import { s as s5 } from './app-seg-5.js';

const segments = [s0, s1, s2, s3, s4, s5];
const source = segments.join('');

const base = import.meta.url;
function rewriteImports(src) {
  return src.replace(/from\s+(['"])([^'"]+)\1/g, (match, q, spec) => {
    if (/^(https?:|data:|blob:)/i.test(spec)) return match;
    try {
      const abs = new URL(spec, base).href;
      return 'from ' + q + abs + q;
    } catch {
      return match;
    }
  });
}

const code = rewriteImports(source);
const blob = new Blob([code], { type: 'text/javascript' });
const url = URL.createObjectURL(blob);
import(url).catch((err) => {
  console.error('BabelCodec failed to load local application module', err);
  const d = document.getElementById('diagnostics');
  if (d) {
    d.textContent = 'Application failed to start. See console for details.';
    d.className = 'diagnostics diag-err';
  }
});
