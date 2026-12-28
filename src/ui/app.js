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

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const DETECT_DEBOUNCE_MS = 280;

let currentBytes = null;
let originalBytes = null;
let currentArtifact = null;
let originalArtifact = null;
let currentDetection = null;
let currentFile = null;
let currentThumbUrl = null;
let isImageInput = false;
let ingestToken = 0;
let inputGeneration = 0;
let inputSource = 'TEXT';

const $ = (s) => document.querySelector(s);
const els = {};
let inspectorView, structureView, logicView, sha256View, computerView, textView, cpuView, mediaView;
let detectTimer = null;

const FORMATS = [
  ['text','Text'],['bytes','Raw bytes (hex)'],['binary','Binary'],['hex','Hexadecimal'],
  ['base64','Base64'],['decimal','Decimal'],['octal','Octal'],['ascii','ASCII (strict)'],
  ['utf8','UTF-8'],['morse','Morse'],
];

function bumpInputGeneration() {
  inputGeneration += 1;
  return inputGeneration;
}

/** Drop image/file state so subsequent convert/detect use the textarea only. */
function transitionToTextInput({ preserveText = true, setFormat = true } = {}) {
  ++ingestToken;
  bumpInputGeneration();
  isImageInput = false;
  originalBytes = null;
  currentBytes = null;
  currentArtifact = null;
  originalArtifact = null;
  currentDetection = null;
  currentFile = null;
  inputSource = 'TEXT';
  if (currentThumbUrl) { URL.revokeObjectURL(currentThumbUrl); currentThumbUrl = null; }
  if (els.inputMeta) els.inputMeta.hidden = true;
  if (els.inputThumb) { els.inputThumb.hidden = true; els.inputThumb.removeAttribute('src'); }
  if (els.btnRemoveFile) els.btnRemoveFile.hidden = true;
  if (els.btnOpenStudio) els.btnOpenStudio.hidden = true;
  if (els.fileMeta) els.fileMeta.textContent = '';
  showContextualOps(false);
  if (setFormat && els.fromFormat) els.fromFormat.value = 'text';
  if (!preserveText && els.input) els.input.value = '';
}

function clearFileState(clearBytes = true) {
  ++ingestToken;
  bumpInputGeneration();
  currentFile = null; isImageInput = false; inputSource = 'TEXT';
  if (currentThumbUrl) { URL.revokeObjectURL(currentThumbUrl); currentThumbUrl = null; }
  if (els.inputMeta) els.inputMeta.hidden = true;
  if (els.inputThumb) { els.inputThumb.hidden = true; els.inputThumb.removeAttribute('src'); }
  if (els.btnRemoveFile) els.btnRemoveFile.hidden = true;
  if (els.btnOpenStudio) els.btnOpenStudio.hidden = true;
  if (els.fileMeta) els.fileMeta.textContent = '';
  showContextualOps(false);
  if (clearBytes) {
    currentBytes = null; originalBytes = null;
    currentArtifact = null; originalArtifact = null; currentDetection = null;
  }
}

function onTextInput() {
  const raw = els.input?.value || '';
  if (isImageInput && raw && !raw.startsWith('[Image:')) {
    transitionToTextInput({ preserveText: true });
  } else if (!isImageInput && inputSource !== 'TEXT' && inputSource !== 'CLIPBOARD') {
    inputSource = 'TEXT';
  }
  bumpInputGeneration();
  scheduleDetect();
  if ($('#live-convert')?.checked) runConvert().catch(()=>{});
}

function scheduleDetect() {
  if (detectTimer) clearTimeout(detectTimer);
  detectTimer = setTimeout(() => runDetection().catch(()=>{}), DETECT_DEBOUNCE_MS);
}

async function runDetection() {
  const gen = inputGeneration;
  const text = els.input?.value || '';
  const snapshotBytes = currentBytes;
  const snapshotIsImage = isImageInput;
  const snapshotFile = currentFile;

  if (!text && !snapshotBytes) {
    if (gen !== inputGeneration) return;
    renderDetection(null, null);
    if (els.detectStatus) els.detectStatus.textContent = 'Automatic on input change';
    return;
  }
  try {
    if (els.detectStatus) els.detectStatus.textContent = 'Analyzing…';
    let inputForDetect = snapshotBytes || text;
    if (typeof inputForDetect === 'string' && inputForDetect.startsWith('[Image:')) inputForDetect = snapshotBytes;
    if (!inputForDetect) {
      if (gen !== inputGeneration) return;
      renderDetection(null, null); return;
    }
    const result = await ingestInput(inputForDetect, {
      detectOptions: { decodeNested: true, limits: { maxBytes: MAX_FILE_BYTES } },
      filename: snapshotFile?.name, mimeType: snapshotFile?.type,
    });
    if (gen !== inputGeneration) return;

    if (!snapshotIsImage) {
      currentArtifact = result.artifact; currentDetection = result.detection;
      if (result.artifact.representations?.bytes) currentBytes = result.artifact.representations.bytes;
    } else {
      currentDetection = result.detection;
    }
    renderDetection(result.detection, result.analysis);
    if (els.detectStatus) els.detectStatus.textContent = 'Up to date';
  } catch {
    if (gen !== inputGeneration) return;
    if (els.detectStatus) els.detectStatus.textContent = 'Detection skipped';
  }
}

/* RESTORED_APP_CORE — incomplete; follow-up commit will restore full app.js */
console.error('BabelCodec app.js incomplete restore — waiting for full file push');
