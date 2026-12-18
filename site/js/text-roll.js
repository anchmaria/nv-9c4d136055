// Перекат цифр (стили — css/text-roll.css). Любой элемент с data-roll:
// буквы перекатываются, когда блок появляется на экране, и ещё раз — при наведении мыши.
// Соседние числа в одном блоке (data-roll-group) идут лесенкой, как в исходном компоненте:
// задержка буквы = номер числа × 0,15 с + номер буквы × 0,04 с.
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-roll]'));
  if (!els.length) return;

  function build(el, order) {
    var text = el.textContent;
    el.textContent = '';
    el.classList.add('roll');
    text.split('').forEach(function (ch, j) {
      var c = ch === ' ' ? ' ' : ch;
      var din = order * 0.15 + j * 0.04;
      var box = document.createElement('span');
      box.className = 'roll__ch';
      box.setAttribute('aria-hidden', 'true');
      box.style.setProperty('--d-in', din.toFixed(2) + 's');
      box.style.setProperty('--d-out', (din + 0.2).toFixed(2) + 's');
      box.innerHTML = '<span class="roll__a"></span><span class="roll__b"></span><span class="roll__sp"></span>';
      box.querySelectorAll('span').forEach(function (s) { s.textContent = c; });
      el.appendChild(box);
    });
    var sr = document.createElement('span');
    sr.className = 'roll__sr';
    sr.textContent = text;
    el.appendChild(sr);
  }

  function play(el) {
    el.classList.remove('is-rolling');
    void el.offsetWidth; // перезапуск анимации
    el.classList.add('is-rolling');
  }

  // номер числа внутри своей группы
  var counters = new Map();
  els.forEach(function (el) {
    var group = el.closest('[data-roll-group]') || document.body;
    var n = counters.get(group) || 0;
    counters.set(group, n + 1);
    build(el, n);
    el.addEventListener('mouseenter', function () { play(el); });
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { play(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(play);
  }
})();
