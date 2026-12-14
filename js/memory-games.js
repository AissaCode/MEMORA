export const gameCatalog = [
  { id: 'matching', icon: '▦', titleKey: 'gameMatching', descKey: 'gameMatchingDesc', skillKey: 'skillVisualAssociation' },
  { id: 'sequence', icon: '↗', titleKey: 'gameSequence', descKey: 'gameSequenceDesc', skillKey: 'skillSequence' },
  { id: 'number', icon: '123', titleKey: 'gameNumbers', descKey: 'gameNumbersDesc', skillKey: 'skillDigitRecall' },
  { id: 'words', icon: 'Aa', titleKey: 'gameWords', descKey: 'gameWordsDesc', skillKey: 'skillVerbalRecall' },
  { id: 'visual', icon: '◩', titleKey: 'gameVisual', descKey: 'gameVisualDesc', skillKey: 'skillVisualRecall' },
  { id: 'quick', icon: '⚡', titleKey: 'gameQuick', descKey: 'gameQuickDesc', skillKey: 'skillSpeedRecall' }
];

export function gameSize(level = 1) { return Math.min(8, Math.max(1, Number(level) || 1)); }
export function createNumberChallenge(level = 1, random = Math.random) {
  const length = 3 + gameSize(level);
  return Array.from({ length }, () => Math.floor(random() * 10)).join('');
}
export function createWordChallenge(level = 1, random = Math.random) {
  const words = ['قمر', 'غيمة', 'كتاب', 'نهر', 'شجرة', 'مفتاح', 'نافذة', 'نجمة', 'موسيقى', 'جزيرة', 'زهرة', 'طريق', 'تفاحة', 'مرآة', 'سحابة', 'مجرة'];
  const count = Math.min(10, 3 + gameSize(level));
  const shuffled = [...words].sort(() => random() - 0.5);
  return shuffled.slice(0, count);
}
export function createSequence(level = 1, random = Math.random) {
  const symbols = ['●', '◆', '▲', '■', '✦', '⬟', '✿', '☾'];
  const length = Math.min(9, 2 + gameSize(level));
  return Array.from({ length }, () => symbols[Math.floor(random() * symbols.length)]);
}
export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
