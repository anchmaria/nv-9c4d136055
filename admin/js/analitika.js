// Аналитика (analitika.html): воронка, посещения, источники, цель.
// Настоящих чисел пока нет, поэтому страница пустая. «Показать пример» подставляет условные числа — только чтобы увидеть вид.
// Считаем суммы, а не людей: путь одного человека по сайту не смотрим (CLAUDE.md, «Аналитика — без cookies»).
(function () {
  var root = document.querySelector('[data-analytics]');
  if (!root) return;
  var MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  var OF = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var STEPS = [
    ['Показы', 'сколько раз увидели пост или объявление'],
    ['Посещения сайта', 'открыли сайт'],
    ['Написали', 'форма, чат или вопрос'],
    ['Созвон', 'поговорили с куратором'],
    ['Бесплатное первое занятие', 'пришли на занятие'],
    ['Первый месяц', 'остались заниматься']
  ];
  var example = false;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function $(name) { return root.querySelector('[data-' + name + ']'); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ' '); }
  function sum(list) { return list.reduce(function (a, p) { return a + p.value; }, 0); }
  function period() { return root.querySelector('input[name="period"]:checked').value; }

  // Условные числа: ровная волна, чтобы никто не принял их за настоящие итоги
  function sample(kind) {
    var now = new Date(), points = [], i, d;
    if (kind === 'month') {
      for (i = 29; i >= 0; i--) {
        d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        points.push({ name: d.getDate() + ' ' + OF[d.getMonth()], tick: i % 7 === 1 ? d.getDate() + '.' + (d.getMonth() + 1) : '', value: Math.round(16 + 8 * Math.sin(i / 3.1) + (d.getDay() === 6 ? 9 : 0)) });
      }
    } else {
      for (i = 11; i >= 0; i--) {
        d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        points.push({ name: MONTHS[d.getMonth()] + ' ' + d.getFullYear(), tick: MONTHS[d.getMonth()].slice(0, 3), value: Math.round(420 + 160 * Math.sin(i / 1.9)) });
      }
    }
    var visits = sum(points);
    return {
      points: points,
      time: '2 мин 10 с',
      steps: [visits * 10, visits, Math.round(visits / 20), Math.round(visits / 40), Math.round(visits / 60), Math.round(visits / 120)],
      from: [['Telegram-чаты', 0.34], ['Facebook-группы', 0.18], ['Прямой заход', 0.17], ['Флаер с QR', 0.12], ['E-mail рассылка', 0.1], ['Сарафан', 0.09]]
        .map(function (r) { return [r[0], Math.round(visits * r[1])]; }),
      countries: [['Ирландия', 0.58], ['Россия', 0.24], ['Другие страны', 0.18]]
        .map(function (r) { return [r[0], Math.round(visits * r[1])]; })
    };
  }

  /* ---------- Плитки ---------- */
  function tile(name, value, note) {
    var box = $('tile-' + name);
    box.querySelector('.tile__value').textContent = value;
    box.querySelector('.tile__note').textContent = note;
  }

  /* ---------- Воронка: полоса показывает, какая доля дошла с прошлого шага ---------- */
  function funnel(data) {
    var box = $('funnel');
    box.textContent = '';
    STEPS.forEach(function (s, i) {
      var value = data ? data.steps[i] : null;
      var share = data && i ? value / data.steps[i - 1] * 100 : null;
      var row = el('li', 'step');
      var head = row.appendChild(el('div', 'step__head'));
      head.appendChild(el('span', 'step__name', s[0]));
      head.appendChild(el('b', 'step__value', data ? num(value) : '—'));
      if (i) {
        var bar = row.appendChild(el('div', 'bar'));
        bar.appendChild(el('span')).style.width = (share || 0) + '%';
      }
      row.appendChild(el('p', 'step__note', s[1] + (share === null ? '' : '. Дошли ' + (share < 10 ? share.toFixed(1).replace('.', ',') : Math.round(share)) + '% с прошлого шага')));
      box.appendChild(row);
    });
  }

  /* ---------- Посещения: столбики, подписаны самый высокий и самый низкий ---------- */
  function ceiling(max) { // верх шкалы — круглое число
    var step = Math.pow(10, Math.floor(Math.log(max) / Math.LN10));
    return [1, 2, 4, 5, 10].map(function (k) { return k * step; }).filter(function (n) { return n >= max; })[0];
  }

  function chart(data) {
    var box = $('chart'), table = $('chart-table');
    box.textContent = '';
    table.textContent = '';
    box.classList.toggle('is-empty', !data);
    table.closest('details').hidden = !data;
    if (!data) {
      box.removeAttribute('role');
      box.removeAttribute('aria-label');
      box.appendChild(el('span', 'todo', '[Появится после подключения аналитики]'));
      return;
    }
    var pts = data.points, top = ceiling(data.max.value);
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', 'Посещения: больше всего ' + data.max.value + ', ' + data.max.name + '; меньше всего ' + data.min.value + ', ' + data.min.name);
    [1, 0.5, 0].forEach(function (k) {
      var line = box.appendChild(el('div', 'chart__line'));
      line.style.bottom = k * 100 + '%';
      line.appendChild(el('span', '', num(top * k)));
    });
    var tip = el('div', 'chart__tip');
    tip.hidden = true;
    var bars = box.appendChild(el('div', 'chart__bars'));
    pts.forEach(function (p) {
      var slot = bars.appendChild(el('div', 'chart__slot'));
      var bar = slot.appendChild(el('div', 'chart__bar' + (p === data.max ? ' is-max' : '')));
      bar.style.height = p.value / top * 100 + '%';
      if (p === data.max || p === data.min) bar.appendChild(el('b', '', num(p.value)));
      if (p.tick) slot.appendChild(el('span', 'chart__tick', p.tick));
      slot.addEventListener('pointerenter', function () {
        tip.textContent = p.name + ': ' + num(p.value);
        tip.hidden = false;
        var x = slot.offsetLeft + slot.offsetWidth / 2, half = tip.offsetWidth / 2;
        tip.style.left = Math.max(half, Math.min(bars.offsetWidth - half, x)) + 'px';
      });
      var tr = table.appendChild(el('tr'));
      tr.appendChild(el('th', '', p.name)).scope = 'row';
      tr.appendChild(el('td', '', num(p.value)));
    });
    bars.appendChild(tip);
    bars.addEventListener('pointerleave', function () { tip.hidden = true; });
  }

  /* ---------- Источники и страны ---------- */
  function rows(box, list, names) {
    box.textContent = '';
    var max = list ? list[0][1] : 1;
    (list || names.map(function (n) { return [n, null]; })).forEach(function (r) {
      var row = box.appendChild(el('li', 'source'));
      row.appendChild(el('span', '', r[0]));
      row.appendChild(el('b', '', r[1] === null ? '—' : num(r[1])));
      row.appendChild(el('div', 'bar')).appendChild(el('span')).style.width = (r[1] === null ? 0 : r[1] / max * 100) + '%';
    });
  }

  /* ---------- Цель: её ставит администратор ---------- */
  var goal = $('goal');
  function drawGoal(data) {
    var want = Math.max(0, parseInt(goal.querySelector('input').value, 10) || 0);
    var done = data ? data.steps[4] : 0;
    goal.querySelector('.bar span').style.width = (want ? Math.min(100, done / want * 100) : 0) + '%';
    goal.querySelector('.goal__text').textContent = want ? 'Первых занятий: ' + num(done) + ' из ' + num(want) : 'Впишите число, и полоса покажет, сколько уже сделано.';
  }

  function draw() {
    var kind = period();
    var data = example ? sample(kind) : null;
    if (data) {
      data.max = data.points.reduce(function (a, p) { return p.value > a.value ? p : a; });
      data.min = data.points.reduce(function (a, p) { return p.value < a.value ? p : a; });
    }
    tile('visits', data ? num(data.steps[1]) : '—', kind === 'month' ? 'за 30 дней' : 'за 12 месяцев');
    tile('time', data ? data.time : '—', 'в среднем за посещение');
    tile('max', data ? num(data.max.value) : '—', data ? data.max.name : (kind === 'month' ? 'лучший день' : 'лучший месяц'));
    tile('min', data ? num(data.min.value) : '—', data ? data.min.name : (kind === 'month' ? 'самый тихий день' : 'самый тихий месяц'));
    funnel(data);
    chart(data);
    rows($('from'), data && data.from, ['Telegram-чаты', 'Facebook-группы', 'Флаер с QR', 'E-mail рассылка', 'Сарафан', 'Прямой заход']);
    rows($('countries'), data && data.countries, ['Ирландия', 'Россия', 'Другие страны']);
    drawGoal(data);
    root.querySelectorAll('[data-example-note]').forEach(function (n) { n.hidden = !example; });
    $('example').textContent = example ? 'Убрать пример' : 'Показать пример';
    $('example').setAttribute('aria-pressed', example);
  }

  root.addEventListener('change', draw);
  goal.querySelector('input').addEventListener('input', draw);
  $('example').addEventListener('click', function () { example = !example; draw(); });
  draw();
})();
