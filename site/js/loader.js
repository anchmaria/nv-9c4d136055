// Лоадер «Снежный шар» (стили — css/loader.css). Подключать в конце <body>, до остальных скриптов.
//
// Где появляется сам:
//   1. Страница грузится дольше 0,4 с — шар на весь экран, пока не загрузятся картинки и шрифты.
//   2. Блок с атрибутом data-wait (карта, календарь, видеосвязь) — шар поверх блока,
//      пока не загрузятся его <img> и <iframe>. data-wait="on-blue" — для синих блоков,
//      data-wait-text="…" — своя подпись.
// Вручную, для любого ожидания (отправка формы, запрос к CRM):
//   var w = NavaraLoader.show(elem, { text: 'Отправляем…' });
//   …когда готово: w.hide();
(function () {
  var SHOW_DELAY = 400;  // быстрые загрузки без мигания
  var MIN_SHOWN = 500;   // если шар появился — не прячем раньше, чем через полсекунды
  var SAFETY = 10000;    // что бы ни случилось, через 10 с страница открывается

  function spinner(opts) {
    opts = opts || {};
    var pl = document.createElement('div');
    pl.className = 'pl' + (opts.onBlue ? ' pl--on-blue' : '') + (opts.small ? ' pl--small' : '');
    pl.setAttribute('aria-hidden', 'true');
    pl.innerHTML =
      '<div class="pl__outer-ring"></div>' +
      '<div class="pl__inner-ring"></div>' +
      '<div class="pl__track-cover"></div>' +
      '<div class="pl__ball">' +
        '<div class="pl__ball-texture"></div>' +
        '<div class="pl__ball-outer-shadow"></div>' +
        '<div class="pl__ball-inner-shadow"></div>' +
        '<div class="pl__ball-side-shadows"></div>' +
      '</div>';
    return pl;
  }

  function build(className, opts) {
    var box = document.createElement('div');
    box.className = className;
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    box.appendChild(spinner(opts));
    var p = document.createElement('p');
    p.className = 'loader-text';
    p.textContent = opts.text || 'Загружаем…';
    box.appendChild(p);
    return box;
  }

  function fadeOut(box, shownAt) {
    var wait = Math.max(0, MIN_SHOWN - (Date.now() - shownAt));
    setTimeout(function () {
      box.classList.add('is-hidden');
      setTimeout(function () { box.remove(); }, 600);
    }, wait);
  }

  // Шар поверх блока. Возвращает { hide }.
  function show(host, opts) {
    opts = opts || {};
    var box = null, shownAt = 0, done = false;
    function open() {
      if (done) return;
      host.classList.add('wait-host');
      host.setAttribute('aria-busy', 'true');
      box = build('wait-overlay' + (opts.onBlue ? ' wait-overlay--on-blue' : ''), opts);
      host.appendChild(box);
      shownAt = Date.now();
    }
    var t = null;
    if (opts.immediate) open(); else t = setTimeout(open, SHOW_DELAY);
    return {
      hide: function () {
        if (done) return;
        done = true;
        clearTimeout(t);
        host.removeAttribute('aria-busy');
        if (box) fadeOut(box, shownAt);
      }
    };
  }

  // 1. Вся страница
  if (document.readyState !== 'complete') {
    var page = null, pageShownAt = 0, pageDone = false;
    var pageTimer = setTimeout(function () {
      if (pageDone) return;
      page = build('page-loader', { text: 'Загружаем…' });
      document.body.appendChild(page);
      pageShownAt = Date.now();
    }, SHOW_DELAY);
    var finish = function () {
      if (pageDone) return;
      pageDone = true;
      clearTimeout(pageTimer);
      if (page) fadeOut(page, pageShownAt);
    };
    window.addEventListener('load', finish);
    setTimeout(finish, SAFETY);
  }

  // 2. Блоки data-wait
  document.querySelectorAll('[data-wait]').forEach(function (host) {
    var items = Array.prototype.slice.call(host.querySelectorAll('img, iframe'));
    var pending = items.filter(function (el) {
      return el.tagName === 'IFRAME' || !el.complete;
    });
    if (!pending.length && !host.hasAttribute('data-wait-manual')) return;
    var w = show(host, {
      onBlue: host.getAttribute('data-wait') === 'on-blue',
      text: host.getAttribute('data-wait-text') || 'Загружаем…'
    });
    host._navaraWait = w; // для data-wait-manual: скрипт блока сам вызовет host._navaraWait.hide()
    var left = pending.length;
    pending.forEach(function (el) {
      var one = function () { if (--left <= 0 && !host.hasAttribute('data-wait-manual')) w.hide(); };
      el.addEventListener('load', one, { once: true });
      el.addEventListener('error', one, { once: true });
    });
    setTimeout(w.hide, SAFETY);
  });

  window.NavaraLoader = { show: show, spinner: spinner };
})();
