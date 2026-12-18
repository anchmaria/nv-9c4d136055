// Стеклянные папки (стили — css/glass-folder.css, описание — docs/references/glass-folder.md).
//
// Разметка — обычный список ссылок:
//   <section class="folder" id="papka-knigi" data-folder data-art="zoloto" data-words="список,списка,списков">
//     <h2 class="folder__title">Фильмы и книги</h2>
//     <ul class="folder__files">
//       <li><a href="#knigi">Книги</a> <small>позже</small></li>
//     </ul>
//   </section>
// Ссылка «#knigi» открывает лист <article class="file" id="knigi"> из блока .files,
// обычная ссылка (retreat.html) просто ведёт на страницу.
(function () {
  var folders = Array.prototype.slice.call(document.querySelectorAll('[data-folder]'));
  if (!folders.length) return;

  // Размеры папки в её собственных единицах: рисуем 340 × 272 и масштабируем целиком
  var W = 340, H = 272, FRONT_H = 198;
  var STRIP = 38;     // полоса листа с названием, столько же в --gf-stack
  var MAX_FILES = 5;  // правило Марии: список не длиннее 5 пунктов
  var BACK = 'M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z';
  var FRONT = 'M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z';

  // Рисунки задней стенки — только цвета сайта. Картинок нет: узор считается по формуле
  var ART = {
    nebo:    { streak: true, colors: ['#f4f5fa', '#cfdaf3', '#8fa6dd', '#3a5ab5', '#082166', '#8fa6dd', '#e3e9f8'], scale: 0.7, warp: 1.5, angle: -0.6, gloss: 0.2 },
    noch:    { colors: ['#020a22', '#041543', '#082166', '#1c3b92', '#0a2468', '#a27b3a', '#f3dc9a'], scale: 0.7, warp: 3.2, angle: -0.5, gloss: 0.35, veins: 0.3 },
    zoloto:  { colors: ['#fffaf0', '#fff1cc', '#f3dc9a', '#d4af37', '#a27b3a', '#f3dc9a', '#fff6de'], scale: 0.6, warp: 2.6, angle: 0.8, gloss: 0.25 },
    rassvet: { streak: true, colors: ['#e3e9f8', '#f4f5fa', '#fff1cc', '#f3dc9a', '#b9c7ec', '#3a5ab5', '#082166'], scale: 0.7, warp: 1.6, angle: 0.5, gloss: 0.2 },
    farfor:  { streak: true, colors: ['#fbfbfe', '#e3e9f8', '#b3c3ea', '#f4f5fa', '#8fa6dd', '#ffffff'], scale: 0.7, warp: 1.6, angle: 0.35, gloss: 0.25 }
  };

  /* ---------- Узор: шум, дважды «сложенный» сам в себя, со светом по рельефу ---------- */

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Одно и то же название всегда даёт один и тот же узор
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function makeNoise(seed) {
    var r = rng(seed), perm = new Uint8Array(512), grad = new Float32Array(512), p = [], i, j, t;
    for (i = 0; i < 256; i++) p.push(i);
    for (i = 255; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = p[i]; p[i] = p[j]; p[j] = t; }
    for (i = 0; i < 512; i++) perm[i] = p[i & 255];
    for (i = 0; i < 256; i++) { t = r() * Math.PI * 2; grad[i * 2] = Math.cos(t); grad[i * 2 + 1] = Math.sin(t); }
    function noise(x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      var a = perm[X + perm[Y]] * 2, b = perm[X + 1 + perm[Y]] * 2;
      var c = perm[X + perm[Y + 1]] * 2, d = perm[X + 1 + perm[Y + 1]] * 2;
      var d00 = grad[a] * xf + grad[a + 1] * yf, d10 = grad[b] * (xf - 1) + grad[b + 1] * yf;
      var d01 = grad[c] * xf + grad[c + 1] * (yf - 1), d11 = grad[d] * (xf - 1) + grad[d + 1] * (yf - 1);
      var u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00));
    }
    return function (x, y, octaves) {
      var sum = 0, amp = 0.5;
      for (var k = 0; k < octaves; k++) {
        sum += amp * noise(x, y);
        var nx = 1.6 * x + 1.2 * y + 7.1;
        y = -1.2 * x + 1.6 * y + 3.3;
        x = nx;
        amp *= 0.5;
      }
      return sum;
    };
  }

  // Рисунок по частям: step(n) считает ещё n строк и возвращает true, когда всё готово
  function artJob(w, h, recipe, seed) {
    var stops = recipe.colors.map(rgb), last = stops.length - 1;
    var fbm = makeNoise(seed * 977 + 13), r = rng(seed + 1);
    var ox = r() * 50, oy = r() * 50, angle = recipe.angle + (r() - 0.5) * 0.5;
    var ca = Math.cos(angle), sa = Math.sin(angle), m = Math.min(w, h), warp = recipe.warp;
    // Шум считаем на сетке вдвое реже и плавно растягиваем — вчетверо быстрее, разницы не видно
    var gw = Math.ceil(w / 2) + 3, gh = Math.ceil(h / 2) + 3;
    var G = new Float32Array(gw * gh), GQ = new Float32Array(gw * gh);
    var pixels = new Uint8ClampedArray(w * h * 4), row = 0;

    function field(gy) {
      for (var gx = 0; gx < gw; gx++) {
        var u = ((gx - 1) * 2 - w / 2) / m, v = ((gy - 1) * 2 - h / 2) / m;
        var px = (u * ca - v * sa) * recipe.scale, py = (u * sa + v * ca) * recipe.scale;
        if (recipe.streak) { px *= 0.14; py *= 2.2; }
        px += ox; py += oy;
        var qx = fbm(px, py, 3), qy = fbm(px + 5.2, py + 1.3, 3);
        var rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3);
        var ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3);
        G[gy * gw + gx] = fbm(px + warp * rx, py + warp * ry, 4);
        GQ[gy * gw + gx] = Math.sqrt(qx * qx + qy * qy);
      }
    }

    function cr(a, b, c, d) { return (-a + 9 * b + 9 * c - d) / 16; }

    function finish() {
      var F = new Float32Array(w * h), T = new Float32Array(w * gh), x, y, c, o;
      for (y = 0; y < gh; y++) {
        for (x = 0; x < w; x++) {
          o = y * gw + (x >> 1) + 1;
          T[y * w + x] = x & 1 ? cr(G[o - 1], G[o], G[o + 1], G[o + 2]) : G[o];
        }
      }
      for (y = 0; y < h; y++) {
        c = (y >> 1) + 1;
        for (x = 0; x < w; x++) {
          F[y * w + x] = y & 1 ? cr(T[(c - 1) * w + x], T[c * w + x], T[(c + 1) * w + x], T[(c + 2) * w + x]) : T[c * w + x];
        }
      }
      var sample = [], stride = Math.max(1, Math.floor(F.length / 4096)), i;
      for (i = 0; i < F.length; i += stride) sample.push(F[i]);
      sample.sort(function (a, b) { return a - b; });
      var lo = sample[Math.floor(sample.length * 0.02)], hi = sample[Math.floor(sample.length * 0.98)];
      var k = 1 / (hi - lo || 1), slope = k * m * 0.012;
      for (y = 0; y < h; y++) {
        for (x = 0; x < w; x++) {
          i = y * w + x;
          var t = Math.min(1, Math.max(0, (F[i] - lo) * k)) * last;
          var j = Math.min(last - 1, Math.floor(t)), f = t - j;
          f = f * f * (3 - 2 * f);
          var a = stops[j], b = stops[j + 1];
          var gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope;
          var gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope;
          var nd = (gx * 0.55 + gy * 0.65 + 0.52) / Math.sqrt(gx * gx + gy * gy + 1);
          var spec = Math.pow(Math.max(0, nd), 24) * recipe.gloss * 255;
          var q = GQ[((y >> 1) + 1) * gw + (x >> 1) + 1];
          var vein = (recipe.veins || 0) * Math.max(0, 1 - Math.abs(q - 0.42) * 14) * 0.6;
          var lit = (0.82 + 0.28 * nd) * (1 + 0.035 * Math.sin(t / last * 150 + q * 24)) * (1 - vein);
          for (c = 0; c < 3; c++) pixels[i * 4 + c] = (a[c] + (b[c] - a[c]) * f) * lit + spec;
          pixels[i * 4 + 3] = 255;
        }
      }
    }

    return {
      step: function (rows) {
        var end = Math.min(gh, row + rows);
        while (row < end) field(row++);
        if (row < gh) return false;
        finish();
        return true;
      },
      put: function (canvas) {
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').putImageData(new ImageData(pixels, w, h), 0, 0);
        canvas.setAttribute('data-ready', '');
      }
    };
  }

  // Общая очередь: не больше 7 мс на кадр, чтобы страница не подтормаживала
  var queue = [], pumping = false;
  function pump() {
    if (pumping) return;
    pumping = true;
    requestAnimationFrame(function tick() {
      var until = performance.now() + 7;
      while (queue.length && performance.now() < until) {
        if (queue[0].job.step(4)) {
          var head = queue.shift();
          head.job.put(head.canvas);
        }
      }
      if (queue.length) requestAnimationFrame(tick); else pumping = false;
    });
  }
  function paint(canvas, artName, seed) {
    var recipe = ART[artName] || ART.nebo;
    var density = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
    queue.push({ canvas: canvas, job: artJob(Math.round(364 * density), Math.round(296 * density), recipe, seed) });
    pump();
  }

  /* ---------- Сборка папки ---------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // 1 тема, 2 темы, 5 тем
  function plural(n, words) {
    var d = n % 10, h = n % 100;
    return words[d === 1 && h !== 11 ? 0 : d >= 2 && d <= 4 && (h < 12 || h > 14) ? 1 : 2];
  }

  var opened = null; // открыта всегда одна папка

  // Место сверху, куда поднимаются листы. В ряду — одинаковое, чтобы папки стояли ровно;
  // на телефоне папки идут по одной, и у каждой — по числу её листов
  function headroom(n) { return Math.max(40, STRIP * (n - 1) - 4); }
  function fileCount(host) { return Math.min(MAX_FILES, host.querySelectorAll('.folder__files a').length); }
  var tallest = Math.max.apply(null, folders.map(fileCount));

  function build(host, index) {
    var title = host.querySelector('.folder__title').textContent.trim();
    var links = Array.prototype.slice.call(host.querySelectorAll('.folder__files a')).slice(0, MAX_FILES);
    var words = (host.getAttribute('data-words') || 'файл,файла,файлов').split(',');
    var count = links.length + ' ' + plural(links.length, words);
    var seed = hash(title) % 997;

    var root = el('div', 'gf');
    var stage = el('div', 'gf-stage');
    root.appendChild(stage);
    stage.innerHTML =
      '<div class="gf-tilt">' +
        '<div class="gf-shadow" aria-hidden="true"></div>' +
        '<div class="gf-back" aria-hidden="true" style="clip-path:path(\'' + BACK + '\')"><canvas class="gf-art"></canvas><div class="gf-sheen"></div></div>' +
        '<svg class="gf-rim gf-rim--back" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path d="' + BACK + '"/></svg>' +
        '<div class="gf-front" style="clip-path:path(\'' + FRONT + '\')">' +
          '<div class="gf-tint"></div><div class="gf-spec"></div>' +
          '<svg class="gf-rim gf-rim--front" viewBox="0 0 ' + W + ' ' + FRONT_H + '" aria-hidden="true">' +
            '<defs><linearGradient id="gf-rim-' + index + '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/>' +
            '</linearGradient></defs><path d="' + FRONT + '" stroke="url(#gf-rim-' + index + ')"/></svg>' +
          '<button type="button" class="gf-hit" aria-expanded="false"></button>' +
          '<div class="gf-label" aria-hidden="true"></div>' +
          '<div class="gf-key" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4.5v15M4.5 12h15"/></svg></div>' +
        '</div>' +
        '<div class="gf-files" role="list"></div>' +
      '</div>';

    var hit = stage.querySelector('.gf-hit');
    var files = stage.querySelector('.gf-files');
    var label = stage.querySelector('.gf-label');
    label.appendChild(el('span', 'gf-title', title));
    label.appendChild(el('span', 'gf-count', count));
    hit.setAttribute('aria-label', title + ', ' + count);
    files.setAttribute('aria-label', title);
    files.inert = true; // листы закрытой папки не ловят Tab

    links.forEach(function (link, i) {
      var n = links.length, jitter = rng(hash(link.textContent) + i);
      var slot = el('div', 'gf-slot');
      slot.setAttribute('role', 'listitem');
      var sheet = el('a', 'gf-sheet');
      sheet.href = link.getAttribute('href');
      sheet.style.zIndex = i + 1;
      sheet.style.setProperty('--gf-slot', n < 2 ? 0 : (i / (n - 1)) * 2 - 1);
      sheet.style.setProperty('--gf-depth', n - 1 - i);
      sheet.style.setProperty('--gf-jx', ((jitter() - 0.5) * 8).toFixed(2) + 'px');
      sheet.style.setProperty('--gf-jr', ((jitter() - 0.5) * 2).toFixed(2) + 'deg');
      var head = el('span', 'gf-sheet__head');
      head.appendChild(el('span', 'gf-sheet__name', link.textContent.trim()));
      var meta = link.parentNode.querySelector('small');
      if (meta) head.appendChild(el('span', 'gf-sheet__meta', meta.textContent.trim()));
      sheet.appendChild(head);
      var lines = el('span', 'gf-lines');
      lines.setAttribute('aria-hidden', 'true');
      lines.innerHTML = '<i></i><i></i><i></i><i></i>';
      sheet.appendChild(lines);
      slot.appendChild(sheet);
      files.appendChild(slot);
    });

    host.insertBefore(root, host.querySelector('.folder__files'));
    host.classList.add('is-built');

    function fit() {
      var k = Math.min(1, host.clientWidth / W);
      root.style.width = W * k + 'px';
      var alone = host.parentNode.clientWidth < W * 2;
      var top = headroom(alone ? links.length : tallest) * k;
      root.style.height = H * k + top + 'px';
      stage.style.transform = 'translateY(' + top + 'px) scale(' + k + ')';
    }
    fit();
    window.addEventListener('resize', fit);

    var folder = {
      host: host,
      title: title,
      hit: hit,
      sheets: Array.prototype.slice.call(files.querySelectorAll('.gf-sheet')),
      toggle: function (open) {
        if (open && opened && opened !== folder) opened.toggle(false);
        root.toggleAttribute('data-open', open);
        host.classList.toggle('is-open', open);
        hit.setAttribute('aria-expanded', String(open));
        files.inert = !open;
        if (open) opened = folder; else if (opened === folder) opened = null;
      }
    };

    // Открывает нажатие в любое место папки, кроме самих листов
    root.addEventListener('click', function (event) {
      if (event.target.closest('.gf-sheet')) return;
      if (event.target === hit || opened !== folder) folder.toggle(opened !== folder);
    });

    // Свет и лёгкий наклон — за мышью
    var raf = 0, px = 0, py = 0;
    function write() {
      raf = 0;
      root.style.setProperty('--gf-px', px.toFixed(3));
      root.style.setProperty('--gf-py', py.toFixed(3));
    }
    root.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      var r = root.getBoundingClientRect();
      px = ((event.clientX - r.left) / r.width) * 2 - 1;
      py = ((event.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(write);
    });
    root.addEventListener('pointerleave', function () {
      px = py = 0;
      if (!raf) raf = requestAnimationFrame(write);
    });

    // Собираем и рисуем, только когда до папки доскроллили
    function enter() {
      root.setAttribute('data-entered', '');
      paint(stage.querySelector('canvas'), host.getAttribute('data-art'), seed);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        io.disconnect();
        enter();
      }, { threshold: 0.2 });
      io.observe(root);
    } else {
      enter();
    }
    return folder;
  }

  var built = folders.map(build);

  /* ---------- Лист с содержимым файла ---------- */

  var reader = el('dialog', 'reader');
  reader.innerHTML =
    '<div class="reader__bar"><p class="reader__folder"></p>' +
    '<button type="button" class="reader__close" aria-label="Закрыть"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
    '<div class="reader__body"></div>';
  document.body.appendChild(reader);
  var body = reader.querySelector('.reader__body');
  var current = null; // { article, home, opener }

  function putBack() {
    if (!current) return;
    current.home.appendChild(current.article);
    current = null;
  }

  function showFile(article) {
    var opener = null, folder = null;
    built.forEach(function (f) {
      f.sheets.forEach(function (s) {
        if (s.getAttribute('href') === '#' + article.id) { opener = s; folder = f; }
      });
    });
    if (current && current.article === article) return;
    // Открыли кнопкой на странице, а не из папки — вернёмся к этой кнопке, папку не трогаем
    var from = document.activeElement;
    if (from && from !== opener && from.matches('main a[href="#' + article.id + '"], .top a[href="#' + article.id + '"]')) opener = from;
    else if (folder) folder.toggle(true);
    putBack();
    current = { article: article, home: article.parentNode, opener: opener };
    body.appendChild(article);
    reader.querySelector('.reader__folder').textContent = folder ? folder.title : '';
    var heading = article.querySelector('h3');
    if (heading) {
      heading.id = heading.id || article.id + '-nazvanie';
      reader.setAttribute('aria-labelledby', heading.id);
    }
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
  }

  // Адрес страницы помнит открытый лист: ссылку можно прислать, а «Назад» на телефоне закрывает его
  function fromAddress() {
    var id = decodeURIComponent(window.location.hash.slice(1));
    var target = id && document.getElementById(id);
    if (target && target.classList.contains('file')) { showFile(target); return; }
    if (reader.open) reader.close();
    built.forEach(function (f) { if (f.host === target) f.toggle(true); });
  }
  window.addEventListener('hashchange', fromAddress);

  reader.querySelector('.reader__close').addEventListener('click', function () { reader.close(); });
  reader.addEventListener('click', function (event) { if (event.target === reader) reader.close(); });
  reader.addEventListener('close', function () {
    var opener = current && current.opener;
    if (current && window.location.hash === '#' + current.article.id) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    putBack();
    if (opener) opener.focus({ preventScroll: true });
  });

  // Escape и нажатие мимо закрывают папку
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || reader.open || !opened) return;
    var hit = opened.hit;
    opened.toggle(false);
    hit.focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', function (event) {
    if (opened && !reader.open && !opened.host.contains(event.target)) opened.toggle(false);
  });

  fromAddress();
})();
