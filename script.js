const slider = document.querySelector('.slider');
const slides = slider.querySelectorAll('.slide');
const dots = slider.querySelectorAll('.dots button');
let current = 0;

function show(n) {
  slides[current].classList.remove('active');
  dots[current].classList.remove('active');
  current = (n + slides.length) % slides.length;
  slides[current].classList.add('active');
  dots[current].classList.add('active');
}

dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));

// change every 5 seconds, pause while the mouse is on the banner
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => { if (!slider.matches(':hover') && !slider.querySelector(':focus-visible')) show(current + 1); }, 5000);
}
