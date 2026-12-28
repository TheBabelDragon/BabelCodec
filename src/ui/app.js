/**
 * BabelCodec UI v0.15.0 — RESTORE IN PROGRESS
 * Temporary bootstrap: load known-good implementation until full local file is restored.
 */
import('https://cdn.jsdelivr.net/gh/TheBabelDragon/BabelCodec@5b6c82fed5dd31723c05072c4c744c5993de78df/src/ui/app.js').catch((err) => {
  console.error('Failed to load BabelCodec app bootstrap', err);
  const d = document.getElementById('diagnostics');
  if (d) d.textContent = 'Failed to load application module. Please hard-refresh or check network.';
});
