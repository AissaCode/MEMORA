import { dateKey } from './spaced-repetition.js';

export function aggregateStats(cards = [], sessions = [], reviews = [], now = new Date()) {
  const today = dateKey(now);
  const dueCards = cards.filter(card => !card.dueAt || Date.parse(card.dueAt) <= now.getTime());
  const answered = reviews.length;
  const correct = reviews.filter(review => review.correct === true).length;
  const todaySessions = sessions.filter(session => dateKey(session.completedAt || session.startedAt) === today);
  const minutesToday = todaySessions.reduce((sum, session) => sum + (Number(session.minutes) || 0), 0);
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - index));
    const key = dateKey(date);
    const matching = sessions.filter(session => dateKey(session.completedAt || session.startedAt) === key);
    return { key, label: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date), minutes: matching.reduce((sum, session) => sum + (Number(session.minutes) || 0), 0), count: matching.length };
  });
  const subjectMap = new Map();
  for (const card of cards) {
    const subject = card.subject || 'Other';
    const value = subjectMap.get(subject) || { subject, cards: 0, correct: 0, attempts: 0 };
    value.cards += 1;
    value.correct += Number(card.correctCount) || 0;
    value.attempts += (Number(card.correctCount) || 0) + (Number(card.incorrectCount) || 0);
    subjectMap.set(subject, value);
  }
  return { totalCards: cards.length, due: dueCards.length, answered, correct, accuracy: answered ? Math.round((correct / answered) * 100) : 0, minutesToday, todaySessions: todaySessions.length, weekly, subjects: [...subjectMap.values()] };
}
