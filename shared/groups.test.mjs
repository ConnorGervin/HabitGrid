import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupHabits, GROUP_KEYS } from './groups.js';

const H = (id, group, position) => ({ id, name: id, group, position });

test('sections come out in Morning, Food, Fitness, Bedtime order', () => {
  const out = groupHabits([H('b', 'bedtime', 0), H('f', 'food', 0), H('m', 'morning', 0), H('x', 'fitness', 0)]);
  assert.deepEqual(out.map((s) => s.key), ['morning', 'food', 'fitness', 'bedtime']);
});

test('empty groups are skipped', () => {
  const out = groupHabits([H('f', 'food', 0)]);
  assert.deepEqual(out.map((s) => s.key), ['food']);
});

test('ungrouped and unknown-group habits go under Other, last', () => {
  const out = groupHabits([H('o', '', 0), H('m', 'morning', 0), H('u', 'yearly', 0)]);
  assert.deepEqual(out.map((s) => s.key), ['morning', 'other']);
  assert.deepEqual(out[1].habits.map((h) => h.id), ['o', 'u']);
});

test('within a section habits keep their position order', () => {
  const out = groupHabits([H('late', 'food', 3), H('early', 'food', 1), H('mid', 'food', 2)]);
  assert.deepEqual(out[0].habits.map((h) => h.id), ['early', 'mid', 'late']);
});

test('no habits gives no sections', () => {
  assert.deepEqual(groupHabits([]), []);
});

test('the group keys are the four routine groups', () => {
  assert.deepEqual(GROUP_KEYS, ['morning', 'food', 'fitness', 'bedtime']);
});
