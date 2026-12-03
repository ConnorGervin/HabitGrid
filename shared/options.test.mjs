import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cycleSelection, toggleOption, pruneSelection } from './options.js';

const OPTS = ['bb', 'run', 'gym'];

test('cycle: none -> first -> second -> third -> none', () => {
  let s = [];
  s = cycleSelection(s, OPTS); assert.deepEqual(s, ['bb']);
  s = cycleSelection(s, OPTS); assert.deepEqual(s, ['run']);
  s = cycleSelection(s, OPTS); assert.deepEqual(s, ['gym']);
  s = cycleSelection(s, OPTS); assert.deepEqual(s, []);
});

test('cycle with no options stays empty', () => {
  assert.deepEqual(cycleSelection([], []), []);
});

test('cycle from a multi-selection moves on from the last one', () => {
  assert.deepEqual(cycleSelection(['bb', 'gym'], OPTS), []);
  assert.deepEqual(cycleSelection(['bb', 'run'], OPTS), ['gym']);
});

test('cycle from a removed option starts again at the first', () => {
  assert.deepEqual(cycleSelection(['deleted'], OPTS), ['bb']);
});

test('toggle adds and removes one option', () => {
  assert.deepEqual(toggleOption([], 'bb'), ['bb']);
  assert.deepEqual(toggleOption(['bb'], 'run'), ['bb', 'run']);
  assert.deepEqual(toggleOption(['bb', 'run'], 'bb'), ['run']);
});

test('prune drops options that no longer exist and keeps the rest', () => {
  assert.deepEqual(pruneSelection(['bb', 'padel'], OPTS), ['bb']);
  assert.deepEqual(pruneSelection(['padel'], OPTS), []);
});
