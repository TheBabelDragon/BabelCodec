/**
 * BabelCodec UI v0.15.0 — Directional Converter + image-aware input port.
 * Security: textContent only for untrusted data.
 *
 * See PR #37 for full architecture. This file wires the four-stage Converter,
 * preserves original image bytes, supports drag/drop/clipboard, detection panel,
 * contextual image ops, and handoff to Image Studio / Inspector.
 */
import * as BC from '../api/babelcodec.js?v=0.15.0';
import { createInspectorView } from './inspector-view.js?v=0.15.0';
import { createStructureView } from './structure-view.js?v=0.15.0';
import { createLogicView } from './logic-view.js?v=0.15.0';
import { createSha256Lab } from './sha256-lab.js?v=0.15.0';
import { createComputerLab } from './computer-lab.js?v=0.15.0';
import { createTextLab } from './text-lab.js?v=0.15.0';
import { createCpuLab } from './cpu-lab.js?v=0.15.0';
import { createMediaLab } from './media-lab.js?v=0.15.0';
import {
  ingestInput, getDefaultLedger, restoreArtifactLedger,
  createRevision, withHash, analyzeArtifact,
} from '../media/artifacts/index.js?v=0.15.0';
import { detectInput } from '../media/detection/index.js?v=0.15.0';

// PLACEHOLDER - full content too large for single tool call in this step; will use segmented approach
console.error('INCOMPLETE RESTORE - DO NOT USE');
