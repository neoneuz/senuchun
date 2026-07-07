/**
 * Spawns slow, drifting heart particles inside a container for
 * ambient atmosphere. Kept sparse on purpose — a few dozen soft
 * shapes read as "romantic," a hundred reads as "confetti cannon."
 */
function spawnHearts(containerId, options = {}) {
  const { count = 16, minDuration = 9, maxDuration = 17 } = options;
  const container = document.getElementById(containerId);
  if (!container) return;

  const heartSvg =
    '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor">' +
    '<path d="M12 21s-7.5-4.6-10-9.3C.4 8.1 2 4.5 5.4 4.1c2-.2 3.6.9 4.6 2.3 1-1.4 2.6-2.5 4.6-2.3C18 4.5 19.6 8.1 22 11.7 19.5 16.4 12 21 12 21z"/>' +
    '</svg>';

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'heart-particle';
    heart.innerHTML = heartSvg;

    const size = 12 + Math.random() * 22;
    const left = Math.random() * 100;
    const duration = minDuration + Math.random() * (maxDuration - minDuration);
    const delay = Math.random() * duration;
    const drift = `${(Math.random() * 80 - 40).toFixed(0)}px`;

    heart.style.left = `${left}vw`;
    heart.style.width = `${size}px`;
    heart.style.height = `${size}px`;
    heart.style.animationDuration = `${duration}s`;
    // Negative delay starts each heart mid-flight so the scene
    // looks populated immediately instead of building up from empty.
    heart.style.animationDelay = `-${delay}s`;
    heart.style.setProperty('--drift', drift);

    fragment.appendChild(heart);
  }

  container.appendChild(fragment);
}
