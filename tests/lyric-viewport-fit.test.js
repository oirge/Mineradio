'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const THREE = require('../public/vendor/three.r128.min.js');

const source = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8');
function loadFit(viewportWidth, z = 5) {
  const camera = new THREE.PerspectiveCamera(45, viewportWidth / 900, 0.1, 100);
  camera.position.z = z;
  camera.lookAt(0, 0, 0);
  const scene = new THREE.Scene(), stage = new THREE.Group();
  scene.add(stage);
  const start = source.indexOf('function lyricViewportSafeMarginPx(');
  const end = source.indexOf('function buildLyricRowMesh(', start);
  assert.ok(start >= 0 && end > start);
  const context = vm.createContext({ THREE, camera, innerWidth: viewportWidth,
    clampRange: (value, low, high) => Math.min(high, Math.max(low, value)) });
  vm.runInContext(source.slice(start, end), context);
  return { camera, stage, context, bound: 1 - 2 * context.lyricViewportSafeMarginPx(viewportWidth) / viewportWidth };
}

function displayedEdges(group, camera, width) {
  group.updateWorldMatrix(true, false);
  return [-1, 1].map(side => group.localToWorld(new THREE.Vector3(side * width / 2, 0, 0)).project(camera).x);
}

test('short centered text keeps its authored size', () => {
  const { context, stage } = loadFit(1440);
  const line = new THREE.Group();
  stage.add(line);
  context.prepareStageLyricViewportFit(stage);
  assert.equal(context.lyricLineLiveViewportScale(line, 3), 1);
  assert.ok(context.lyricLineLiveViewportScale(line, 8) < 1);
});

test('offset and tilted text fits both edges in a narrow viewport', () => {
  const { context, stage, camera, bound } = loadFit(540);
  const line = new THREE.Group();
  stage.position.x = 0.32;
  stage.rotation.y = Math.PI / 4;
  stage.add(line);
  context.prepareStageLyricViewportFit(stage);
  const scale = context.lyricLineLiveViewportScale(line, 8);
  assert.ok(scale > 0.22 && scale < 1);
  line.scale.setScalar(scale);
  const edges = displayedEdges(line, camera, 8);
  assert.ok(edges.every(edge => Math.abs(edge) <= bound + 1e-7));
  assert.ok(edges.some(edge => Math.abs(edge) > bound - 1e-7));
});

test('a short translation retains its size and gap when the original line shrinks', () => {
  const { context, stage } = loadFit(540);
  const line = new THREE.Group();
  const translation = new THREE.Group();
  stage.add(line);
  line.add(translation);
  line.scale.setScalar(1.04);
  context.prepareStageLyricViewportFit(stage);
  context.fitSingleStageLyric(line, {
    textWorldW: 8, subtitle: translation, subtitleWorldW: 1, subtitleGap: 0.7,
  });
  assert.ok(line.scale.x < 1);
  assert.ok(Math.abs(translation.getWorldScale(new THREE.Vector3()).x - 1.04) < 1e-9);
  assert.ok(Math.abs(translation.getWorldPosition(new THREE.Vector3()).y + 0.7 * 1.04) < 1e-9);
});

test('a long translation fits independently of the short original line', () => {
  const { context, stage, camera, bound } = loadFit(540);
  const line = new THREE.Group(), translation = new THREE.Group();
  stage.add(line);
  line.add(translation);
  context.prepareStageLyricViewportFit(stage);
  context.fitSingleStageLyric(line, {
    textWorldW: 1, subtitle: translation, subtitleWorldW: 8, subtitleGap: 0.7,
  });
  assert.equal(line.scale.x, 1);
  assert.ok(translation.scale.x < 1);
  assert.ok(displayedEdges(translation, camera, 8).every(edge => Math.abs(edge) <= bound + 1e-7));
});
