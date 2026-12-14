const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

export const ratings = ['again', 'hard', 'good', 'easy'];

/**
 * A transparent local scheduler, not an FSRS implementation. Correctly labelled
 * intervals are a practice aid; they are not evidence of long-term retention.
 */
export function scheduleReview(card, rating, now = Date.now()) {
  if (!ratings.includes(rating)) throw new TypeError(`Unknown rating: ${rating}`);
  const reps = Math.max(0, Number(card.repetitions) || 0);
  const previousInterval = Math.max(0, Number(card.intervalDays) || 0);
  const ease = Math.min(3.2, Math.max(1.3, Number(card.easeFactor) || 2.3));
  let intervalMs;
  let nextReps;
  let nextEase = ease;

  if (rating === 'again') {
    intervalMs = 10 * MINUTE;
    nextReps = 0;
    nextEase = Math.max(1.3, ease - 0.2);
  } else if (rating === 'hard') {
    intervalMs = (previousInterval ? Math.max(0.5, previousInterval * 1.2) : 0.5) * DAY;
    nextReps = reps + 1;
    nextEase = Math.max(1.3, ease - 0.12);
  } else if (rating === 'good') {
    const days = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(previousInterval + 1, previousInterval * ease);
    intervalMs = days * DAY;
    nextReps = reps + 1;
    nextEase = Math.min(3.2, ease + 0.02);
  } else {
    const days = reps === 0 ? 3 : Math.max(4, previousInterval * ease * 1.3);
    intervalMs = days * DAY;
    nextReps = reps + 1;
    nextEase = Math.min(3.2, ease + 0.12);
  }

  const dueAt = new Date(now + intervalMs).toISOString();
  return { ...card, repetitions: nextReps, intervalDays: intervalMs / DAY, easeFactor: Number(nextEase.toFixed(2)), dueAt, lastReviewedAt: new Date(now).toISOString(), lastRating: rating, reviewCount: (Number(card.reviewCount) || 0) + 1 };
}

export function isDue(card, now = Date.now()) {
  if (!card.dueAt) return true;
  const due = Date.parse(card.dueAt);
  return !Number.isFinite(due) || due <= now;
}

export function getDueCards(cards, now = Date.now()) {
  return cards.filter(card => isDue(card, now));
}

export function dateKey(value = new Date()) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function daysAgo(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
}
