// Золотая кнопка (сниппет Марии, docs/references/gold-button-snippet.md):
// круги от нажатия и экономия батареи — золото крутится, только пока кнопка видна на экране.
(function () {
  var btns = Array.prototype.slice.call(document.querySelectorAll('.btn-gold'));

  btns.forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      var r = b.getBoundingClientRect();
      var s = document.createElement('span');
      s.className = 'gold-ripple';
      s.style.left = (e.clientX - r.left) + 'px';
      s.style.top = (e.clientY - r.top) + 'px';
      b.appendChild(s);
      setTimeout(function () { s.remove(); }, 620);
    });
  });

  // Градиент перерисовывается каждый кадр — крутим только то, что видно.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('gold-run', e.isIntersecting); });
    }, { rootMargin: '80px' });
    btns.forEach(function (b) { io.observe(b); });
  } else {
    btns.forEach(function (b) { b.classList.add('gold-run'); });
  }
})();
