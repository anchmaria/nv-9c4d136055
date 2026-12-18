// Шапка над синими блоками («Стоимость», «Записаться», подвал): текст шапки становится светлым.
// Над светлыми карточками форм внутри синей секции текст остаётся тёмным.
(function () {
  var header = document.querySelector('.site-header');
  var dark = document.querySelectorAll('.section-dark, .site-footer');
  var light = document.querySelectorAll('.section-dark .form-card');
  if (!header || !dark.length || !('IntersectionObserver' in window)) {
    return;
  }

  var under = [];
  var io;

  function isLight(el) {
    return el.classList.contains('form-card');
  }

  function update() {
    var d = under.some(function (el) { return !isLight(el); });
    var l = under.some(isLight);
    header.classList.toggle('on-dark', d && !l);
  }

  function watch() {
    if (io) {
      io.disconnect();
    }
    under = [];
    // Смотрим только на полосу экрана под шапкой
    var below = Math.max(0, window.innerHeight - header.offsetHeight);
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = under.indexOf(e.target);
        if (e.isIntersecting && i < 0) { under.push(e.target); }
        if (!e.isIntersecting && i >= 0) { under.splice(i, 1); }
      });
      update();
    }, { rootMargin: '0px 0px -' + below + 'px 0px' });
    dark.forEach(function (el) { io.observe(el); });
    light.forEach(function (el) { io.observe(el); });
  }

  watch();
  window.addEventListener('resize', watch);
})();
