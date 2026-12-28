export function playCloseSound() {
  if (document.documentElement.dataset.soundMuted === 'true') return;
  const hit = new Audio('/mixkit-wood-hard-hit-2182.wav');
  hit.volume = 0.85;
  hit.play().catch(() => {});
}
