const sentencePattern = /[^.!?؟\n]+[.!?؟]?/g;

export function splitSentences(text) {
  return String(text || '').split(/\n+/).flatMap(line => line.match(sentencePattern) || []).map(item => item.trim()).filter(item => item.length > 24);
}

export function extractConcepts(text, limit = 8) {
  const sentences = splitSentences(text);
  const ranked = sentences.map((sentence, index) => {
    const words = sentence.split(/\s+/).filter(word => word.length > 3);
    const emphasis = /(?:يعني|هو|هي|يُعرّف|تعريف|because|means|defined as|is the|are the|therefore|لأن|بسبب|ينتج عن)/i.test(sentence) ? 2 : 0;
    return { sentence, score: Math.min(words.length, 25) + emphasis * 5 + Math.max(0, 5 - index * 0.2) };
  });
  return ranked.sort((a, b) => b.score - a.score).slice(0, limit).map(item => item.sentence);
}

export function makeDraftCards(text, limit = 8) {
  return extractConcepts(text, limit).map(sentence => {
    const separator = sentence.match(/^(.{3,90}?)(?:\s+(?:يعني|هو|هي|is|are|means|refers to)\s+)(.{8,})$/i);
    if (separator) return { question: `اشرح: ${separator[1].trim()}`, answer: separator[2].trim() };
    return { question: `ما الفكرة الأساسية في العبارة التالية؟\n${sentence}`, answer: sentence };
  });
}

export function makeQuizDrafts(text, limit = 5) {
  return extractConcepts(text, limit).map((sentence, index) => ({
    question: `سؤال ${index + 1}: أي عبارة تلخص إحدى أفكار النص؟`,
    answer: sentence,
    explanation: 'هذه مسودة مستخرجة آليًا محليًا من جملة في النص؛ راجع دقتها قبل اعتمادها.'
  }));
}
