import { getAll, put, remove } from './database.js';

export function createCard(fields, now = new Date()) {
  const question = String(fields.question || '').trim();
  const answer = String(fields.answer || '').trim();
  if (!question || !answer) throw new Error('Both the prompt and answer are required.');
  const timestamp = now.toISOString();
  return {
    id: fields.id || crypto.randomUUID(),
    question,
    answer,
    subjectId: fields.subjectId || '',
    subject: String(fields.subject || '').trim(),
    type: fields.type || 'qa',
    options: Array.isArray(fields.options) ? fields.options : [],
    note: String(fields.note || '').trim(),
    image: fields.image || '',
    createdAt: fields.createdAt || timestamp,
    updatedAt: timestamp,
    dueAt: fields.dueAt || timestamp,
    intervalDays: Number(fields.intervalDays) || 0,
    repetitions: Number(fields.repetitions) || 0,
    easeFactor: Number(fields.easeFactor) || 2.3,
    reviewCount: Number(fields.reviewCount) || 0,
    correctCount: Number(fields.correctCount) || 0,
    incorrectCount: Number(fields.incorrectCount) || 0,
    lastReviewedAt: fields.lastReviewedAt || null,
    lastRating: fields.lastRating || null
  };
}

export async function saveCard(fields) {
  const card = createCard(fields);
  await put('cards', card);
  return card;
}

export async function listCards() {
  return getAll('cards');
}

export async function deleteCard(id) {
  return remove('cards', id);
}

export function readImageFile(file, maxBytes = 1_500_000) {
  if (!file || !file.type.startsWith('image/')) return Promise.reject(new Error('Choose an image file.'));
  if (file.size > maxBytes) return Promise.reject(new Error('Image is too large (maximum 1.5 MB).'));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('Could not read image.'));
    reader.readAsDataURL(file);
  });
}
