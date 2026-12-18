// 3D-карточка: плавный наклон за мышью (как useSpring во framer-motion, damping 15 / stiffness 150).
// Только для мыши и только если человек не просил «меньше движения».
(function () {
  var cards = document.querySelectorAll('[data-card3d]');
  if (!cards.length) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var MAX = 10.5; // градусов, как в исходном компоненте

  cards.forEach(function (card) {
    var target = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
    var running = false, last = 0;

    function step(t) {
      var dt = Math.min((t - last) / 1000, 0.032); last = t;
      ['x', 'y'].forEach(function (k) {
        var force = 150 * (target[k] - pos[k]) - 15 * vel[k]; // пружина
        vel[k] += force * dt;
        pos[k] += vel[k] * dt;
      });
      card.style.transform = 'rotateX(' + (-pos.y * 2 * MAX).toFixed(2) + 'deg) rotateY(' + (pos.x * 2 * MAX).toFixed(2) + 'deg)';
      var still = Math.abs(target.x - pos.x) < 0.001 && Math.abs(target.y - pos.y) < 0.001 &&
                  Math.abs(vel.x) < 0.001 && Math.abs(vel.y) < 0.001;
      if (still) { running = false; return; }
      requestAnimationFrame(step);
    }
    function kick() {
      if (running) return;
      running = true; last = performance.now();
      requestAnimationFrame(step);
    }

    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width - 0.5;
      target.y = (e.clientY - r.top) / r.height - 0.5;
      kick();
    });
    card.addEventListener('mouseleave', function () {
      target.x = 0; target.y = 0;
      kick();
    });
  });
})();
