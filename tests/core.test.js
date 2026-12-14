import test from 'node:test';
import assert from 'node:assert/strict';
import { scheduleReview, isDue, getDueCards } from '../js/spaced-repetition.js';
import { createCard } from '../js/flashcards.js';
import { formatTime, secondsFor } from '../js/focus.js';
import { createSequence, createNumberChallenge } from '../js/memory-games.js';
import { aggregateStats } from '../js/statistics.js';

const fixedNow = Date.parse('2026-05-01T12:00:00.000Z');

test('new card with Good receives first spaced interval and increments repetitions', () => {
  const next = scheduleReview({ id: 'x', repetitions: 0 }, 'good', fixedNow);
  assert.equal(next.repetitions, 1);
  assert.equal(next.intervalDays, 1);
  assert.equal(Date.parse(next.dueAt), fixedNow + 86400000);
});

test('Again schedules a short relearning interval and resets repetition run', () => {
  const next = scheduleReview({ id: 'x', repetitions: 4, intervalDays: 8 }, 'again', fixedNow);
  assert.equal(next.repetitions, 0);
  assert.equal(next.intervalDays, 10 / 1440);
  assert.equal(Date.parse(next.dueAt), fixedNow + 600000);
});

test('Hard and Easy produce ordered intervals for a new card', () => {
  const hard = scheduleReview({}, 'hard', fixedNow);
  const good = scheduleReview({}, 'good', fixedNow);
  const easy = scheduleReview({}, 'easy', fixedNow);
  assert.ok(hard.intervalDays < good.intervalDays);
  assert.ok(good.intervalDays < easy.intervalDays);
});

test('scheduler rejects unknown ratings and due filter handles malformed dates safely', () => {
  assert.throws(() => scheduleReview({}, 'excellent', fixedNow), /Unknown rating/);
  assert.equal(isDue({ dueAt: 'not-a-date' }, fixedNow), true);
  assert.deepEqual(getDueCards([{ dueAt: new Date(fixedNow - 1).toISOString() }, { dueAt: new Date(fixedNow + 1).toISOString() }], fixedNow).length, 1);
});

test('card creation trims fields and requires question and answer', () => {
  const card = createCard({ id: 'sample', question: ' Q ', answer: ' A ', subject: 'Bio' }, new Date(fixedNow));
  assert.equal(card.question, 'Q');
  assert.equal(card.answer, 'A');
  assert.equal(card.subject, 'Bio');
  assert.throws(() => createCard({ question: 'only question' }), /required/);
});

test('focus time formatting and presets are stable', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(3661), '61:01');
  assert.equal(secondsFor('pomodoro', 'work'), 1500);
  assert.equal(secondsFor('long', 'rest'), 600);
});

test('memory challenges respect the selected level size bounds', () => {
  assert.equal(createSequence(2, () => 0).length, 4);
  assert.equal(createNumberChallenge(1, () => 0).length, 4);
});

test('statistics count today reviews accurately without claiming long-term retention', () => {
  const now = new Date(fixedNow);
  const stats = aggregateStats([{ id: 'c1', dueAt: new Date(fixedNow - 1000).toISOString(), subject: 'Biology', correctCount: 2, incorrectCount: 1 }], [{ id: 's1', startedAt: now.toISOString(), minutes: 25 }], [{ correct: true }, { correct: false }], now);
  assert.equal(stats.totalCards, 1);
  assert.equal(stats.due, 1);
  assert.equal(stats.accuracy, 50);
  assert.equal(stats.minutesToday, 25);
});
