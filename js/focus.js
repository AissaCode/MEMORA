export const focusPresets = {
  pomodoro: { work: 25, rest: 5 },
  long: { work: 50, rest: 10 },
  custom: { work: 30, rest: 5 }
};

export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

export function secondsFor(mode, phase = 'work', customWork = 30, customRest = 5) {
  const preset = focusPresets[mode] || focusPresets.custom;
  const minutes = mode === 'custom' ? (phase === 'work' ? customWork : customRest) : (phase === 'work' ? preset.work : preset.rest);
  return Math.max(1, Number(minutes) || 1) * 60;
}
