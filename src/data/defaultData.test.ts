import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CLASS_ROSTERS,
  DEFAULT_QUESTION_PACKS,
  GAME_CATALOG,
  loadClassRosters,
  loadQuestionPacks,
} from './defaultData';

test('GAME_CATALOG includes all 5 classroom games', () => {
  assert.equal(GAME_CATALOG.length, 5);
  assert.deepEqual(
    GAME_CATALOG.map((g) => g.id),
    ['lucky-wheel', 'duck-race', 'tug-of-war', 'mystery-box', 'golden-bell']
  );
});

test('loadQuestionPacks and loadClassRosters safely fall back to built-in defaults', () => {
  const packs = loadQuestionPacks();
  const rosters = loadClassRosters();
  assert.equal(packs.length, DEFAULT_QUESTION_PACKS.length);
  assert.equal(rosters.length, DEFAULT_CLASS_ROSTERS.length);
  assert.ok(packs.every((p) => p.questions.length > 0));
  assert.ok(rosters.every((r) => r.students.length > 0));
});
