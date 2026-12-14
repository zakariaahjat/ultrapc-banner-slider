/* =========================================================
   UltraPC hero slider
   Powers all three demos: fade, slide and zoom.
   ========================================================= */

class HeroSlider {
  constructor(root) {
    this.root = root;
    this.slides = [...root.querySelectorAll('.slide')];
    this.buttons = [...root.querySelectorAll('.indicator button')];
    this.track = root.querySelector('.slider__track');
    this.fill = root.querySelector('.indicator__fill');
    this.viewport = root.querySelector('.slider__viewport');
    this.total = this.slides.length;
    this.index = Math.max(0, this.slides.findIndex((s) => s.classList.contains('is-active')));
    this.duration = Number(root.dataset.interval) || 5000;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.timer = null;
    this.remaining = this.duration;
    this.startedAt = 0;
    this.paused = false;
    this.holds = new Set();

    // Keep the CSS progress animation in sync with the JS autoplay timing.
    root.style.setProperty('--slide-interval', `${this.duration}ms`);

    this.hideInactiveSlides();
    this.bind();

    if (!this.reduced) this.startTimer();
  }

  hideInactiveSlides() {
    this.slides.forEach((slide, i) => {
      if (i === this.index) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
  }

  bind() {
    this.buttons.forEach((button, i) => {
      button.addEventListener('click', () => this.go(i));
    });

    this.root.querySelectorAll('.slider__nav').forEach((button) => {
      const step = button.classList.contains('slider__nav--next') ? 1 : -1;
      button.addEventListener('click', () => this.go(this.index + step));
    });

    // Swipe on touch / pen devices.
    let startX = null;
    let startY = null;

    this.viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      startX = e.clientX;
      startY = e.clientY;
    });

    this.viewport.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        this.go(this.index + (dx < 0 ? 1 : -1));
      }
      startX = null;
      startY = null;
    });

    // Touch devices have no hover: the first tap reveals the banners.
    this.root.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') this.root.classList.add('is-revealed');
    });

    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' && !this.root.contains(e.target)) {
        this.root.classList.remove('is-revealed');
      }
    });

    // Pause while the mouse is over the banner or focus is inside it.
    this.root.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') this.hold('hover');
    });
    this.root.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') this.release('hover');
    });
    this.root.addEventListener('focusin', () => this.hold('focus'));
    this.root.addEventListener('focusout', (e) => {
      if (!this.root.contains(e.relatedTarget)) this.release('focus');
    });

    this.root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.go(this.index + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.go(this.index - 1);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.hold('hidden');
      else this.release('hidden');
    });
  }

  go(next) {
    const target = (next + this.total) % this.total;

    this.slides[this.index].classList.remove('is-active');
    this.slides[this.index].setAttribute('aria-hidden', 'true');
    this.buttons[this.index].classList.remove('is-active');
    this.buttons[this.index].removeAttribute('aria-current');

    this.index = target;

    this.slides[this.index].classList.add('is-active');
    this.slides[this.index].removeAttribute('aria-hidden');
    this.buttons[this.index].classList.add('is-active');
    this.buttons[this.index].setAttribute('aria-current', 'true');

    if (this.root.dataset.transition === 'slide') {
      this.track.style.transform = `translate3d(-${this.index * 100}%, 0, 0)`;
    }

    this.restartProgress();
    this.restartTimer();
  }

  restartProgress() {
    if (!this.fill) return;
    // Reflow trick so the line animation starts from zero on every change.
    this.fill.style.animation = 'none';
    void this.fill.offsetWidth;
    this.fill.style.animation = '';
  }

  restartTimer() {
    this.remaining = this.duration;
    if (this.reduced || this.paused) return;
    this.startTimer();
  }

  startTimer() {
    if (this.reduced || this.paused || this.timer) return;
    clearTimeout(this.timer);
    this.startedAt = performance.now();
    this.timer = setTimeout(() => this.advance(), this.remaining);
  }

  advance() {
    this.timer = null;
    this.remaining = this.duration;
    this.go(this.index + 1);
  }

  hold(reason) {
    const wasEmpty = this.holds.size === 0;
    this.holds.add(reason);
    if (wasEmpty) this.pause();
  }

  release(reason) {
    this.holds.delete(reason);
    if (this.holds.size === 0) this.resume();
  }

  pause() {
    if (this.reduced || this.paused) return;
    this.paused = true;
    this.root.classList.add('is-paused');

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
      const elapsed = performance.now() - this.startedAt;
      this.remaining = Math.max(250, this.remaining - elapsed);
    }
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.root.classList.remove('is-paused');
    if (!this.reduced) this.startTimer();
  }
}

document.querySelectorAll('[data-slider]').forEach((root) => new HeroSlider(root));
