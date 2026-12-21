(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealTargets = document.querySelectorAll('.hero-copy, .hero-art, .intro, .features article, .daily-copy, .daily-step, .closing');
  let observer;

  function setupMotion() {
    if (observer) observer.disconnect();
    document.documentElement.classList.remove('js-motion');
    if (reducedMotion.matches) {
      revealTargets.forEach(element => element.classList.remove('reveal', 'is-visible'));
      document.querySelectorAll('.parallax-layer').forEach(element => element.style.removeProperty('--parallax-y'));
      return;
    }
    if ('IntersectionObserver' in window) {
      revealTargets.forEach((element, index) => {
        element.classList.add('reveal');
        element.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 90}ms`);
      });
      document.documentElement.classList.add('js-motion');
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }), { threshold: 0.08 });
      revealTargets.forEach(element => observer.observe(element));
    }
    updateParallax();
  }

  const layers = [
    [document.querySelector('.phone'), -0.035],
    [document.querySelector('.tag-top'), 0.045],
    [document.querySelector('.tag-bottom'), -0.05],
    [document.querySelector('.orbit-two'), 0.025]
  ].filter(([element]) => element);
  layers.forEach(([element]) => element.classList.add('parallax-layer'));
  let scheduled = false;
  function updateParallax() {
    scheduled = false;
    if (reducedMotion.matches) return;
    const flow = document.querySelector('.daylight-flow');
    if (flow) {
      const rect = flow.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (rect.height + window.innerHeight)));
      flow.style.setProperty('--evening', progress.toFixed(3));
    }
    const hero = document.querySelector('.hero-art');
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const distance = Math.max(-400, Math.min(400, window.innerHeight / 2 - (rect.top + rect.height / 2)));
    layers.forEach(([element, speed]) => element.style.setProperty('--parallax-y', `${(distance * speed).toFixed(1)}px`));
  }
  window.addEventListener('scroll', () => {
    if (!scheduled && !reducedMotion.matches) {
      scheduled = true;
      requestAnimationFrame(updateParallax);
    }
  }, { passive: true });
  window.addEventListener('resize', updateParallax, { passive: true });
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', setupMotion);
  setupMotion();

  // The introduction is visual, non-blocking, and shown only once per tab session.
  const splash = document.querySelector('.splash');
  let splashTimer;
  if (splash && !reducedMotion.matches) {
    let alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem('dua-splash-seen') === '1'; } catch (_) {}
    if (!alreadySeen) {
      try { sessionStorage.setItem('dua-splash-seen', '1'); } catch (_) {}
      splash.hidden = false;
      splash.removeAttribute('aria-hidden');
      const closeSplash = () => {
        clearTimeout(splashTimer);
        splash.classList.add('is-leaving');
        splash.setAttribute('aria-hidden', 'true');
        window.setTimeout(() => { splash.hidden = true; }, 650);
      };
      splash.querySelector('.splash-skip').addEventListener('click', closeSplash, { once: true });
      splashTimer = window.setTimeout(closeSplash, 1800);
      if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches && !splash.hidden) closeSplash();
      });
    }
  }

  document.querySelectorAll('.button, .nav-button, .sound-toggle').forEach(element => {
    element.addEventListener('click', event => {
      if (reducedMotion.matches) return;
      const rect = element.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.setAttribute('aria-hidden', 'true');
      ripple.style.left = `${event.detail ? event.clientX - rect.left : rect.width / 2}px`;
      ripple.style.top = `${event.detail ? event.clientY - rect.top : rect.height / 2}px`;
      element.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  });

  // Sound is deliberately opt-in and played only in response to a user action.
  const toggle = document.querySelector('.sound-toggle');
  if (!toggle) return;
  let soundOn = false;
  let audioContext;
  function chime() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioContext ||= new AudioContext();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const now = audioContext.currentTime;
      const gain = audioContext.createGain();
      const oscillator = audioContext.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.36);
    } catch (_) { /* Audio is optional; navigation must always work. */ }
  }
  toggle.addEventListener('click', () => {
    soundOn = !soundOn;
    toggle.setAttribute('aria-pressed', String(soundOn));
    toggle.setAttribute('aria-label', `Turn sound effects ${soundOn ? 'off' : 'on'}`);
    toggle.querySelector('.sound-label').textContent = `Sound ${soundOn ? 'on' : 'off'}`;
    if (soundOn) chime();
  });
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    if (soundOn) chime();
  }));
})();
