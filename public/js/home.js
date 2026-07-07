document.addEventListener('DOMContentLoaded', () => {
  spawnHearts('heartsField', { count: 22 });
  renderGallery();
  wireQuestionButtons();
});

// ✏️ EDIT: drop your own photos into public/images/gallery/ and list
// them here. Missing files automatically fall back to a placeholder
// card, so the page still looks good before you add real photos.
const photos = [
  { src: '/images/gallery/1.jpg', caption: 'Hammasi boshlangan joy', tilt: '-4deg' },
  { src: '/images/gallery/2.jpg', caption: "O'sha sayohatimiz", tilt: '3deg' },
  { src: '/images/gallery/3.jpg', caption: 'Kulgili qiyofalar', tilt: '-2deg' },
  { src: '/images/gallery/4.jpg', caption: 'Faqat ikkalamiz', tilt: '4deg' },
];

function renderGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    const figure = document.createElement('figure');
    figure.className = 'polaroid';
    figure.style.setProperty('--tilt', photo.tilt || '-3deg');

    figure.innerHTML = `
      <div class="tape"></div>
      <div class="frame"></div>
      <figcaption>${photo.caption}</figcaption>
    `;

    const frame = figure.querySelector('.frame');
    const img = new Image();
    img.src = photo.src;
    img.alt = photo.caption;
    img.loading = 'lazy';

    img.addEventListener('error', () => {
      frame.innerHTML = `
        <div class="placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M12 21s-7.5-4.6-10-9.3C.4 8.1 2 4.5 5.4 4.1c2-.2 3.6.9 4.6 2.3 1-1.4 2.6-2.5 4.6-2.3C18 4.5 19.6 8.1 22 11.7 19.5 16.4 12 21 12 21z"/>
          </svg>
          <span>bu yerga rasm qo'shing</span>
        </div>
      `;
    });

    frame.appendChild(img);
    fragment.appendChild(figure);
  });

  grid.appendChild(fragment);
}

function wireQuestionButtons() {
  const yesBtn = document.getElementById('yesBtn');
  const noBtn = document.getElementById('noBtn');
  const note = document.getElementById('responseNote');
  if (!yesBtn || !noBtn || !note) return;

  yesBtn.addEventListener('click', async () => {
    const originalLabel = yesBtn.textContent;
    yesBtn.disabled = true;
    yesBtn.textContent = 'Yuborilmoqda…';
    setNote('', '');

    try {
      const response = await fetch('/api/telegram/notify', { method: 'POST' });
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Yuborib bo'lmadi.");
      }

      yesBtn.textContent = 'Yuborildi 💖';
      setNote('success', "Yuborildi — u buni tez orada ko'radi. 💌");
    } catch (err) {
      yesBtn.disabled = false;
      yesBtn.textContent = originalLabel;
      setNote('error', "Hozircha yuborib bo'lmadi — birozdan so'ng qayta urinib ko'ring.");
    }
  });

  // The "No" button playfully dodges the cursor — but only on
  // devices with real hover + a precise pointer. Touch users always
  // get a plain, directly-tappable button (no hover to dodge with),
  // and keyboard focus never triggers the dodge either.
  const canDodge = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const maxDodges = 6;
  let dodgeCount = 0;

  if (canDodge) {
    noBtn.addEventListener('mouseenter', () => {
      if (dodgeCount >= maxDodges) return;
      dodgeCount += 1;

      const rect = noBtn.getBoundingClientRect();
      const margin = 24;
      const maxX = Math.max(margin, window.innerWidth - rect.width - margin);
      const maxY = Math.max(margin, window.innerHeight - rect.height - margin);

      const x = margin + Math.random() * (maxX - margin);
      const y = margin + Math.random() * (maxY - margin);

      noBtn.classList.add('dodging');
      noBtn.style.left = `${x}px`;
      noBtn.style.top = `${y}px`;
    });
  }

  noBtn.addEventListener('click', () => {
    setNote('', "Hechqisi yo'q — shoshilma. Boshqa tugma hech qayerga ketmaydi. 💭");
  });

  function setNote(kind, message) {
    note.textContent = message;
    note.className = 'response-note' + (kind ? ` ${kind}` : '');
  }
}
