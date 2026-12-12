export function triggerJellyPop(el: HTMLElement | null): void {
  if (!el) return;
  el.classList.remove('lumaa-jelly-pop');
  void el.offsetWidth;
  el.classList.add('lumaa-jelly-pop');
}

export function flyProductToTarget(
  sourceEl: HTMLElement | null,
  targetBtnId: string,
  badgeId: string,
  onArrive?: () => void
): void {
  const targetBtn = document.getElementById(targetBtnId);
  const badgeEl = document.getElementById(badgeId);
  if (!targetBtn || !sourceEl) {
    if (onArrive) onArrive();
    triggerJellyPop(badgeEl);
    triggerJellyPop(targetBtn);
    return;
  }

  const card = sourceEl.closest('.tilt-card');
  const imgEl = card ? card.querySelector('img') : null;
  const startRect = (imgEl || sourceEl).getBoundingClientRect();
  const endRect = targetBtn.getBoundingClientRect();

  const startX = startRect.left + startRect.width / 2;
  const startY = startRect.top + startRect.height / 2;
  const endX = endRect.left + endRect.width / 2;
  const endY = endRect.top + endRect.height / 2;
  const ctrlX = (startX + endX) / 2;
  const ctrlY = Math.min(startY, endY) - 130;

  const size = 56;
  const clone = document.createElement(imgEl ? 'img' : 'div');
  clone.className = 'lumaa-fly-clone';
  if (imgEl && clone instanceof HTMLImageElement) {
    clone.src = imgEl.src;
    clone.alt = '';
  } else {
    clone.style.background = 'linear-gradient(135deg, #960928 0%, #FFF59D 100%)';
  }
  clone.style.width = `${size}px`;
  clone.style.height = `${size}px`;
  clone.style.left = `${-size / 2}px`;
  clone.style.top = `${-size / 2}px`;
  clone.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(1)`;
  document.body.appendChild(clone);

  const duration = 560;
  const startTime = performance.now();

  function step(now: number) {
    const raw = Math.min(1, (now - startTime) / duration);
    const t = 1 - Math.pow(1 - raw, 2.1);
    const inv = 1 - t;
    const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    const scale = 1 - 0.72 * t;
    const rot = -10 + 24 * t;
    const opacity = raw > 0.82 ? Math.max(0, 1 - (raw - 0.82) / 0.18) : 1;

    clone.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    clone.style.opacity = opacity.toFixed(3);

    if (raw < 1) {
      requestAnimationFrame(step);
    } else {
      clone.remove();
      if (onArrive) onArrive();
      triggerJellyPop(badgeEl);
      triggerJellyPop(targetBtn);
    }
  }

  requestAnimationFrame(step);
}

export function smoothScrollToY(targetY: number, duration = 560): void {
  const startY = window.scrollY;
  const diff = targetY - startY;
  const startTime = performance.now();
  function step(now: number) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    window.scrollTo(0, startY + diff * eased);
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

export function spawnSparkles(originX: number, originY: number): void {
  const icons = ['♡', '✦', '✿', '♡', '★'];
  const colors = ['#960928', '#D97706', '#E11D48', '#805347', '#960928'];
  icons.forEach((char, i) => {
    const sp = document.createElement('span');
    sp.className = 'lumaa-sparkle-pop';
    sp.textContent = char;
    sp.style.left = `${originX}px`;
    sp.style.top = `${originY}px`;
    sp.style.color = colors[i % colors.length];
    sp.style.setProperty('--sx', `${(i - 2) * 26 + (Math.random() * 14 - 7)}px`);
    sp.style.setProperty('--sy', `${-60 - Math.random() * 35}px`);
    sp.style.setProperty('--sr', `${(i - 2) * 18}deg`);
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 800);
  });
}
