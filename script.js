const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('.reveal');
if (reduceMotion) {
  revealItems.forEach((item) => item.classList.add('visible'));
} else {
  revealItems.forEach((item) => {
    const siblings = [...item.parentElement.querySelectorAll('.reveal')];
    const siblingIndex = siblings.indexOf(item);
    item.style.setProperty('--reveal-delay', `${Math.min(siblingIndex * 120, 500)}ms`);
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  revealItems.forEach((item) => observer.observe(item));
}

/* Studio Configurator — marque switching with transitions */
const studio = document.querySelector('.studio-configurator');
if (studio) {
  const tabs = [...studio.querySelectorAll('.studio-tab')];
  const cars = [...studio.querySelectorAll('.studio-car')];
  const caption = studio.querySelector('.studio-caption');
  const peekPrev = studio.querySelector('.studio-peek-prev img');
  const peekNext = studio.querySelector('.studio-peek-next img');
  const shadow = studio.querySelector('.studio-ground-shadow');
  const prevBtn = studio.querySelector('.studio-prev');
  const nextBtn = studio.querySelector('.studio-next');

  const marques = [
    { name: 'Rolls-Royce', src: 'assets/rolls-royce.png', caption: 'The definitive marque. For those who arrive first.' },
    { name: 'Range Rover', src: 'assets/range-rover.png', caption: 'Commanding presence, for every terrain.' },
    { name: 'Jaguar', src: 'assets/jaguar.png', caption: 'The distinguished choice.' },
    { name: 'BMW', src: 'assets/bmw.png', caption: 'Precision engineering, avant-garde design.' },
    { name: 'Mercedes-Benz', src: 'assets/mercedes.png', caption: 'Timeless prestige, reimagined.' },
    { name: 'Audi', src: 'assets/audi.png', caption: 'For the considered drive.' }
  ];

  let activeIdx = 0;
  let transitioning = false;

  function setStudioCar(newIdx, direction) {
    if (transitioning || newIdx === activeIdx) return;
    transitioning = true;
    const oldIdx = activeIdx;
    activeIdx = (newIdx + marques.length) % marques.length;
    const exitClass = direction === 'left' ? 'exit-left' : 'exit-right';
    const enterClass = direction === 'left' ? 'enter-right' : 'enter-left';

    // Update tabs
    tabs.forEach((tab, i) => {
      const isActive = i === activeIdx;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    // Fade caption
    caption.style.opacity = '0';
    setTimeout(() => {
      caption.textContent = marques[activeIdx].caption;
      caption.style.opacity = '1';
    }, 250);

    // Update peeking cars
    const prevIdx = (activeIdx - 1 + marques.length) % marques.length;
    const nextIdx = (activeIdx + 1) % marques.length;
    peekPrev.src = marques[prevIdx].src;
    peekPrev.alt = marques[prevIdx].name;
    peekNext.src = marques[nextIdx].src;
    peekNext.alt = marques[nextIdx].name;

    // Transition cars
    const oldCar = cars[oldIdx];
    const newCar = cars[activeIdx];

    if (reduceMotion) {
      oldCar.classList.remove('active');
      newCar.classList.add('active');
      transitioning = false;
      return;
    }

    // Exit old
    oldCar.classList.add(exitClass);
    oldCar.classList.remove('active');

    // Prepare incoming
    newCar.classList.add(enterClass);
    // Force reflow
    void newCar.offsetWidth;
    // Animate in
    newCar.classList.remove(enterClass);
    newCar.classList.add('active');

    // Shadow pulse
    shadow.style.opacity = '.3';
    setTimeout(() => { shadow.style.opacity = '1'; }, 100);

    // Cleanup after transition
    setTimeout(() => {
      oldCar.classList.remove(exitClass);
      transitioning = false;
    }, 580);
  }

  // Tab clicks
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = parseInt(tab.dataset.index, 10);
      const direction = idx > activeIdx ? 'left' : 'right';
      setStudioCar(idx, direction);
    });
  });

  // Arrow clicks
  prevBtn.addEventListener('click', () => setStudioCar(activeIdx - 1, 'right'));
  nextBtn.addEventListener('click', () => setStudioCar(activeIdx + 1, 'left'));

  // Keyboard support (left/right arrows when tabs are focused)
  studio.querySelector('.studio-tabs').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setStudioCar(activeIdx + 1, 'left'); tabs[activeIdx].focus(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setStudioCar(activeIdx - 1, 'right'); tabs[activeIdx].focus(); }
  });
}

const parallaxCards = document.querySelectorAll('[data-parallax]');
if (!reduceMotion) {
  parallaxCards.forEach((card) => {
    const imgWrap = card.querySelector('.cutout-container img')?.parentElement || card.querySelector('.chapter-car-img');
    if (!imgWrap) return;
    card.addEventListener('pointermove', (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      imgWrap.style.transform = `rotateX(${y * -6}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener('pointerleave', () => {
      imgWrap.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  });
}

/* Chapter-reveal: scroll-in (scale+rotateX) and scroll-out (shrink+fade) */
const chapterSections = document.querySelectorAll('.chapter-reveal');
if (reduceMotion) {
  chapterSections.forEach((ch) => ch.classList.add('ch-visible'));
} else {
  const chapterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
        entry.target.classList.add('ch-visible');
        entry.target.classList.remove('ch-exiting');
      } else if (!entry.isIntersecting) {
        const rect = entry.target.getBoundingClientRect();
        // Only apply exit state if the section has scrolled ABOVE viewport (user scrolled past it)
        if (rect.bottom < 0) {
          entry.target.classList.add('ch-exiting');
          entry.target.classList.remove('ch-visible');
        }
      }
    });
  }, { threshold: [0, 0.15, 0.3] });
  chapterSections.forEach((ch) => chapterObserver.observe(ch));
}


const carousel = document.querySelector('[data-carousel]');
if (carousel) {
  const carouselSection = carousel.closest('.carousel-section') || carousel.parentElement;
  const slides = [...carousel.querySelectorAll('.carousel-slide')];
  const dots = carouselSection.querySelector('.carousel-dots');
  const count = carouselSection.querySelector('.carousel-count b');
  const n = slides.length;

  /* Smooth 3D coverflow — mirrors the Originkit component's math. */
  const SCALE_STEP = 0.16;
  const MAX_VISIBLE = 2;
  const DEPTH = 240;
  const TILT = 12;
  const SIDE_TILT = 8;
  const GAP = 8;
  const DIM = 0.4; // inactive cards are dimmed by a black overlay
  const DUR = 0.6;
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const TRANS = `transform ${DUR}s ${EASE}, opacity ${DUR}s ${EASE}`;
  const lockMs = Math.max(50, DUR * 1000);

  let activeIndex = 0;
  let autoplay;
  let interactionTimer;
  let locked = false;

  slides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show ${index + 1} of ${slides.length}`);
    dot.addEventListener('click', () => {
      goTo(index);
      restartAutoplay();
    });
    dots.append(dot);
  });

  function render() {
    slides.forEach((slide, i) => {
      let rel = i - activeIndex;
      if (rel > n / 2) rel -= n;
      if (rel < -n / 2) rel += n;
      const ax = Math.abs(rel);
      const visible = ax <= MAX_VISIBLE;
      const isActive = rel === 0;
      const sc = Math.max(0.4, 1 - ax * SCALE_STEP);
      const tx = rel * (GAP * 30);
      const tz = -ax * DEPTH;
      const ry = -rel * TILT;
      const rz = rel * SIDE_TILT;

      slide.style.transform = `translate(-50%, -50%) translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`;
      slide.style.opacity = visible ? '1' : '0';
      slide.style.zIndex = String(n - ax);
      slide.style.pointerEvents = visible ? 'auto' : 'none';
      slide.style.cursor = visible && !isActive ? 'pointer' : 'default';
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!visible));

      const dim = slide.querySelector('.carousel-dim');
      if (dim) dim.style.opacity = isActive ? '0' : String(DIM);
    });
    dots.querySelectorAll('.carousel-dot').forEach((dot, index) => dot.classList.toggle('active', index === activeIndex));
    count.textContent = String(activeIndex + 1).padStart(2, '0');
  }

  function goTo(index) {
    if (locked) return;
    locked = true;
    activeIndex = (index + n) % n;
    render();
    window.setTimeout(() => { locked = false; }, lockMs);
  }

  function stopAutoplay() {
    window.clearInterval(autoplay);
    autoplay = undefined;
  }

  function startAutoplay() {
    if (reduceMotion || window.matchMedia('(max-width: 768px)').matches) return;
    stopAutoplay();
    autoplay = window.setInterval(() => goTo(activeIndex + 1), 3800);
  }

  function restartAutoplay() {
    stopAutoplay();
    window.clearTimeout(interactionTimer);
    interactionTimer = window.setTimeout(startAutoplay, 5000);
  }

  slides.forEach((slide, i) => {
    slide.addEventListener('click', () => {
      if (slide.style.pointerEvents === 'none') return;
      goTo(i);
      restartAutoplay();
    });
  });

  carousel.querySelector('.carousel-prev').addEventListener('click', () => { goTo(activeIndex - 1); restartAutoplay(); });
  carousel.querySelector('.carousel-next').addEventListener('click', () => { goTo(activeIndex + 1); restartAutoplay(); });
  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('touchstart', stopAutoplay, { passive: true });
  carousel.addEventListener('touchend', restartAutoplay, { passive: true });
  carousel.addEventListener('pointerdown', stopAutoplay);
  carousel.addEventListener('pointerup', restartAutoplay);
  render();
  startAutoplay();
}

/* Section flip scroll transitions — applied to hero, fleet */
const flipSections = document.querySelectorAll('.section-flip');
if (!reduceMotion && flipSections.length) {
  // Mark hero as flip-in immediately (it's at the top)
  flipSections[0].classList.add('flip-in');

  const flipObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const el = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
        el.classList.remove('flip-out', 'flip-pending');
        el.classList.add('flip-in');
      } else if (!entry.isIntersecting) {
        const rect = entry.target.getBoundingClientRect();
        if (rect.bottom < 0) {
          // Scrolled past — flip out
          el.classList.remove('flip-in', 'flip-pending');
          el.classList.add('flip-out');
        } else if (rect.top > window.innerHeight) {
          // Below viewport — pending flip in
          el.classList.remove('flip-in', 'flip-out');
          el.classList.add('flip-pending');
        }
      }
    });
  }, { threshold: [0, 0.15, 0.4] });
  flipSections.forEach((s) => flipObserver.observe(s));
} else {
  flipSections.forEach((s) => s.classList.add('flip-in'));
}

/* Split-flap animated heading */
const flipEl = document.querySelector('.flip-word');
if (flipEl) {
  const words = ['EXCLUSIVE', 'EFFORTLESS', 'CHAUFFEURED', 'YOURS'];
  let wordIdx = 0;
  
  function renderWord(word) {
    flipEl.innerHTML = '';
    [...word].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'flip-char';
      span.textContent = ch;
      span.style.transitionDelay = `${i * 30}ms`;
      flipEl.appendChild(span);
    });
  }
  
  function flipToWord(newWord) {
    const chars = flipEl.querySelectorAll('.flip-char');
    chars.forEach((c) => c.classList.add('flipping'));
    setTimeout(() => {
      renderWord(newWord);
      const newChars = flipEl.querySelectorAll('.flip-char');
      newChars.forEach((c) => c.classList.add('flipping'));
      void flipEl.offsetWidth;
      newChars.forEach((c) => c.classList.remove('flipping'));
    }, 400);
  }
  
  renderWord(words[0]);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      wordIdx = (wordIdx + 1) % words.length;
      flipToWord(words[wordIdx]);
    }, 2800);
  } else {
    setInterval(() => {
      wordIdx = (wordIdx + 1) % words.length;
      flipEl.style.opacity = '0';
      setTimeout(() => { renderWord(words[wordIdx]); flipEl.style.opacity = '1'; }, 300);
    }, 2800);
  }
}

/* Text scramble on hover */
document.querySelectorAll('[data-scramble]').forEach((el) => {
  const original = el.textContent;
  const chars = '!<>-_\/[]{}—=+*^?#_';
  let rafId, timeout;
  el.addEventListener('mouseenter', () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let iteration = 0;
    const len = original.length;
    clearInterval(rafId);
    rafId = setInterval(() => {
      el.textContent = original.split('').map((ch, i) => {
        if (i < iteration) return original[i];
        return chars[Math.floor(Math.random() * chars.length)];
      }).join('');
      iteration += 1/3;
      if (iteration >= len) { clearInterval(rafId); el.textContent = original; }
    }, 30);
  });
  el.addEventListener('mouseleave', () => { clearInterval(rafId); el.textContent = original; });
});

/* Enquiry form validation */
const eqForm = document.getElementById('enquiry-form');
if (eqForm) {
  eqForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    eqForm.querySelectorAll('[required]').forEach((field) => {
      const parent = field.closest('.form-field');
      if (!field.value.trim() || (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) || (field.type === 'tel' && !/^[0-9]{10,15}$/.test(field.value.replace(/[\s-]/g, '')))) {
        parent.classList.add('invalid');
        valid = false;
      } else {
        parent.classList.remove('invalid');
      }
    });
    if (valid) {
      eqForm.hidden = true;
      document.getElementById('form-success').hidden = false;
    }
  });
  eqForm.querySelectorAll('input, select, textarea').forEach((f) => {
    f.addEventListener('input', () => f.closest('.form-field').classList.remove('invalid'));
  });
}

/* Pixel background — "The details matter" (dark-band) section.
   Canvas grid of pixels that grows in on scroll, then shimmers — mirrored from
   the Originkit Pixel Card component. Palette follows the site's gold theme. */
const pixelSection = document.querySelector('.dark-band');
if (pixelSection) {
  const pixelCanvas = pixelSection.querySelector('.dark-band-canvas');
  const pixelCtx = pixelCanvas && pixelCanvas.getContext('2d');
  if (pixelCanvas && pixelCtx) {
    const PIXEL_COLORS = ['#c9a876', '#8b6b43', '#e6d3ae'];
    const PIXEL_SIZE = 2;
    const PIXEL_DURATION_MS = 800;
    const PIXEL_SPEED = 0.16; // speed 80 * 0.002 throttle
    const PIXEL_OPACITY = 0.5; // subtle background presence
    const pixelReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pixelList = [];
    let pixelRaf = null;
    let pixelPrev = 0;
    let pixelAnim = 'none';

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    function buildPixels() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.floor(pixelSection.clientWidth);
      const height = Math.floor(pixelSection.clientHeight);
      pixelCanvas.width = width * dpr;
      pixelCanvas.height = height * dpr;
      pixelCanvas.style.width = `${width}px`;
      pixelCanvas.style.height = `${height}px`;
      pixelCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = width > 900 ? 10 : 6;
      const factor = PIXEL_SIZE / 2;
      pixelList = [];
      let idx = 0;
      for (let x = 0; x < width; x += gap) {
        for (let y = 0; y < height; y += gap) {
          const dx = x - width / 2;
          const dy = y - height / 2;
          pixelList.push({
            x,
            y,
            color: PIXEL_COLORS[idx++ % PIXEL_COLORS.length],
            size: 0,
            speed: (Math.random() * 0.8 + 0.1) * PIXEL_SPEED,
            minSize: 0.5 * factor,
            maxSize: Math.random() * (PIXEL_SIZE - 0.5 * factor) + 0.5 * factor,
            delay: Math.sqrt(dx * dx + dy * dy),
            counter: 0,
            counterStep: Math.random() * 4 + (width + height) * 0.01,
            isShimmer: false,
            isReverse: false,
            growStart: null,
            shrinkStart: null,
            shrinkFrom: 0,
            isIdle: false,
          });
        }
      }
    }

    function drawPixel(p) {
      const offset = PIXEL_SIZE * 0.5 - p.size * 0.5;
      pixelCtx.globalAlpha = PIXEL_OPACITY;
      pixelCtx.fillStyle = p.color;
      pixelCtx.fillRect(p.x + offset, p.y + offset, p.size, p.size);
      pixelCtx.globalAlpha = 1;
    }

    function stepPixel(p, now) {
      if (pixelAnim === 'appear') {
        p.isIdle = false;
        p.shrinkStart = null;
        if (p.counter <= p.delay) { p.counter += p.counterStep; return; }
        if (!p.isShimmer) {
          if (p.growStart === null) p.growStart = now;
          const t = Math.min(1, (now - p.growStart) / PIXEL_DURATION_MS);
          p.size = easeOutCubic(t) * p.maxSize;
          if (t >= 1) p.isShimmer = true;
        }
        if (p.isShimmer) {
          if (p.size >= p.maxSize) p.isReverse = true;
          else if (p.size <= p.minSize) p.isReverse = false;
          p.size += p.isReverse ? -p.speed : p.speed;
        }
        drawPixel(p);
      } else {
        p.isShimmer = false;
        p.counter = 0;
        p.growStart = null;
        if (p.size <= 0) {
          p.isIdle = true;
          p.shrinkStart = null;
          return;
        }
        if (p.shrinkStart === null) {
          p.shrinkStart = now;
          p.shrinkFrom = p.size;
        }
        const t = Math.min(1, (now - p.shrinkStart) / PIXEL_DURATION_MS);
        p.size = p.shrinkFrom * (1 - easeOutCubic(t));
        if (t >= 1) p.size = 0;
        drawPixel(p);
      }
    }

    function clearCanvas() {
      pixelCtx.save();
      pixelCtx.setTransform(1, 0, 0, 1, 0, 0);
      pixelCtx.clearRect(0, 0, pixelCanvas.width, pixelCanvas.height);
      pixelCtx.restore();
    }

    function pixelLoop() {
      pixelRaf = requestAnimationFrame(pixelLoop);
      const now = performance.now();
      if (now - pixelPrev < 1000 / 60) return;
      pixelPrev = now;
      clearCanvas();
      let allIdle = true;
      for (let i = 0; i < pixelList.length; i++) {
        stepPixel(pixelList[i], now);
        if (!pixelList[i].isIdle) allIdle = false;
      }
      if (allIdle) {
        cancelAnimationFrame(pixelRaf);
        pixelRaf = null;
      }
    }

    function startPixelAnim(name) {
      if (pixelRaf !== null) cancelAnimationFrame(pixelRaf);
      if (!pixelList.length) return;
      pixelPrev = performance.now();
      pixelAnim = name;
      pixelLoop();
    }

    function drawPixelStatic() {
      clearCanvas();
      pixelList.forEach((p) => {
        p.size = p.maxSize;
        drawPixel(p);
      });
    }

    buildPixels();

    if (pixelReduceMotion) {
      drawPixelStatic();
    } else {
      const pixelObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          startPixelAnim(entry.isIntersecting ? 'appear' : 'disappear');
        });
      }, { threshold: 0.1 });
      pixelObserver.observe(pixelSection);
    }

    const pixelResizeObserver = new ResizeObserver(() => {
      buildPixels();
      if (pixelRaf !== null) cancelAnimationFrame(pixelRaf);
      pixelRaf = null;
      if (pixelReduceMotion) {
        drawPixelStatic();
      } else {
        const rect = pixelSection.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) startPixelAnim('appear');
      }
    });
    pixelResizeObserver.observe(pixelSection);
  }
}