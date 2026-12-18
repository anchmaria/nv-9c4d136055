// Переключатель «День · Сумерки · Ночь» с жидким стеклом.
// Основа — apple-liquid-glass-switcher (21st.dev, автор Den Dionigi), переписан без React.
// Ставится в любой <div data-theme-switcher></div>. Стили — css/theme-switcher.css.
// Эффект линзы (искажение под стеклом) работает в Chrome и Edge; в Safari и Firefox — обычное матовое стекло.
(function () {
  var OPTIONS = [
    { value: 'day', label: 'День', path:
      '<path fill="var(--c)" fill-rule="evenodd" clip-rule="evenodd" d="M18 12a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/>' +
      '<path fill="var(--c)" d="M17 6.038a1 1 0 1 1 2 0v3a1 1 0 0 1-2 0v-3ZM24.244 7.742a1 1 0 1 1 1.618 1.176L24.1 11.345a1 1 0 1 1-1.618-1.176l1.763-2.427ZM29.104 13.379a1 1 0 0 1 .618 1.902l-2.854.927a1 1 0 1 1-.618-1.902l2.854-.927ZM29.722 20.795a1 1 0 0 1-.619 1.902l-2.853-.927a1 1 0 1 1 .618-1.902l2.854.927ZM25.862 27.159a1 1 0 0 1-1.618 1.175l-1.763-2.427a1 1 0 1 1 1.618-1.175l1.763 2.427ZM19 30.038a1 1 0 0 1-2 0v-3a1 1 0 1 1 2 0v3ZM11.755 28.334a1 1 0 0 1-1.618-1.175l1.764-2.427a1 1 0 1 1 1.618 1.175l-1.764 2.427ZM6.896 22.697a1 1 0 1 1-.618-1.902l2.853-.927a1 1 0 1 1 .618 1.902l-2.853.927ZM6.278 15.28a1 1 0 1 1 .618-1.901l2.853.927a1 1 0 1 1-.618 1.902l-2.853-.927ZM10.137 8.918a1 1 0 0 1 1.618-1.176l1.764 2.427a1 1 0 0 1-1.618 1.176l-1.764-2.427Z"/>' },
    { value: 'dusk', label: 'Сумерки', path:
      '<path fill="var(--c)" d="M5 21a1 1 0 0 1 1-1h24a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1ZM12 25a1 1 0 0 1 1-1h10a1 1 0 1 1 0 2H13a1 1 0 0 1-1-1ZM15 29a1 1 0 0 1 1-1h4a1 1 0 1 1 0 2h-4a1 1 0 0 1-1-1ZM18 13a6 6 0 0 1 5.915 7h-2.041A4.005 4.005 0 0 0 18 15a4 4 0 0 0-3.874 5h-2.041A6 6 0 0 1 18 13ZM17 7.038a1 1 0 1 1 2 0v3a1 1 0 0 1-2 0v-3ZM24.244 8.742a1 1 0 1 1 1.618 1.176L24.1 12.345a1 1 0 1 1-1.618-1.176l1.763-2.427ZM29.104 14.379a1 1 0 0 1 .618 1.902l-2.854.927a1 1 0 1 1-.618-1.902l2.854-.927ZM6.278 16.28a1 1 0 1 1 .618-1.901l2.853.927a1 1 0 1 1-.618 1.902l-2.853-.927ZM10.137 9.918a1 1 0 0 1 1.618-1.176l1.764 2.427a1 1 0 0 1-1.618 1.176l-1.764-2.427Z"/>' },
    { value: 'night', label: 'Ночь', path:
      '<path fill="var(--c)" d="M12.5 8.473a10.968 10.968 0 0 1 8.785-.97 7.435 7.435 0 0 0-3.737 4.672l-.09.373A7.454 7.454 0 0 0 28.732 20.4a10.97 10.97 0 0 1-5.232 7.125l-.497.27c-5.014 2.566-11.175.916-14.234-3.813l-.295-.483C5.53 18.403 7.13 11.93 12.017 8.77l.483-.297Zm4.234.616a8.946 8.946 0 0 0-2.805.883l-.429.234A9 9 0 0 0 10.206 22.5l.241.395A9 9 0 0 0 22.5 25.794l.416-.255a8.94 8.94 0 0 0 2.167-1.99 9.433 9.433 0 0 1-2.782-.313c-5.043-1.352-8.036-6.535-6.686-11.578l.147-.491c.242-.745.573-1.44.972-2.078Z"/>' }
  ];

  // Папка с картинками — рядом с js/, с какой бы страницы ни подключили скрипт (панель управления лежит в admin/)
  var IMG = document.currentScript ? document.currentScript.src.replace(/js\/[^\/]*$/, 'img/') : 'img/';

  // Фильтры линзы: карты искажения лежат файлами в img/ (из исходного компонента)
  var FILTERS =
    '<svg class="switcher__filters" aria-hidden="true" focusable="false">' +
    ['switcher', 'toggler'].map(function (id) {
      return '<filter id="glass-' + id + '" primitiveUnits="objectBoundingBox">' +
        '<feImage result="map" width="100%" height="100%" x="0" y="0" href="' + IMG + 'glass-map-' + id + '.webp"/>' +
        '<feGaussianBlur in="SourceGraphic" stdDeviation="' + (id === 'switcher' ? '0.04' : '0.01') + '" result="blur"/>' +
        '<feDisplacementMap in="blur" in2="map" scale="0.5" xChannelSelector="R" yChannelSelector="G"/>' +
        '</filter>';
    }).join('') +
    '</svg>';

  function current() {
    return document.documentElement.getAttribute('data-theme') || 'day';
  }

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('navara-theme', theme); } catch (e) {}
  }

  document.querySelectorAll('[data-theme-switcher]').forEach(function (host, n) {
    var name = 'theme-' + n;
    var fs = document.createElement('fieldset');
    fs.className = 'switcher';
    fs.innerHTML = '<legend class="switcher__legend">Оформление</legend>' +
      OPTIONS.map(function (o, i) {
        return '<label class="switcher__option" title="' + o.label + '">' +
          '<input class="switcher__input" type="radio" name="' + name + '" value="' + o.value + '" data-option="' + (i + 1) + '" aria-label="' + o.label + '">' +
          '<svg class="switcher__icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">' + o.path + '</svg>' +
          '</label>';
      }).join('') + (n === 0 ? FILTERS : '');
    host.appendChild(fs);

    var inputs = fs.querySelectorAll('.switcher__input');
    function sync() {
      inputs.forEach(function (inp) { inp.checked = inp.value === current(); });
      var i = OPTIONS.map(function (o) { return o.value; }).indexOf(current());
      fs.style.setProperty('--i', i < 0 ? 0 : i);
      fs.setAttribute('data-option', i + 1);
    }
    sync();

    inputs.forEach(function (inp) {
      inp.addEventListener('change', function () {
        var from = Number(fs.getAttribute('data-option'));
        var to = Number(inp.getAttribute('data-option'));
        apply(inp.value);
        // стекло растягивается тем сильнее, чем дальше прыжок
        fs.classList.remove('is-moving-1', 'is-moving-2');
        void fs.offsetWidth;
        fs.classList.add(Math.abs(to - from) > 1 ? 'is-moving-2' : 'is-moving-1');
        document.querySelectorAll('.switcher').forEach(function (other) {
          if (other !== fs && other._sync) other._sync();
        });
        sync();
      });
    });
    fs._sync = sync;
  });

  // Если тема не выбрана вручную — следуем за системой (кроме страниц со своей темой по умолчанию)
  if (window.matchMedia && !document.documentElement.hasAttribute('data-theme-default')) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      var saved = null;
      try { saved = localStorage.getItem('navara-theme'); } catch (err) {}
      if (saved) return;
      document.documentElement.setAttribute('data-theme', e.matches ? 'night' : 'day');
      document.querySelectorAll('.switcher').forEach(function (s) { if (s._sync) s._sync(); });
    });
  }
})();
