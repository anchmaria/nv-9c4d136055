// Календарь (kalendar.html): месяц, день и форма «Добавить». Данные — ../site/js/demo-svyaz.js.
(function () {
  var D = window.NavaraDemo;
  var root = document.querySelector('[data-calendar]');
  if (!D || !root) return;
  var NAMES = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var title = root.querySelector('.cal__title');
  var body = root.querySelector('tbody');
  var dayTitle = root.querySelector('.day__title');
  var dayList = root.querySelector('.day__list');
  var form = root.querySelector('[data-add]');
  var whoField = form.querySelector('[data-who]');
  var today = D.plus(0);
  var picked = today;
  var first = D.parse(today);
  first.setDate(1);

  function label(e) { return D.KINDS[e.kind] + (e.who ? ': ' + e.who : ''); }
  function on(date) { return D.get().events.filter(function (e) { return e.date === date; }).sort(D.byTime); }

  function pick(date, focus) {
    picked = date;
    var d = D.parse(date);
    if (d.getMonth() !== first.getMonth() || d.getFullYear() !== first.getFullYear()) first = new Date(d.getFullYear(), d.getMonth(), 1);
    form.elements.date.value = date;
    draw();
    if (focus) body.querySelector('[data-date="' + date + '"]').focus();
  }

  function draw() {
    title.textContent = NAMES[first.getMonth()] + ' ' + first.getFullYear();
    body.textContent = '';
    var shift = (first.getDay() + 6) % 7; // неделя с понедельника
    var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    for (var i = 0; i < Math.ceil((shift + days) / 7) * 7; i++) {
      if (i % 7 === 0) var row = body.insertRow();
      var cell = row.insertCell();
      var n = i - shift + 1;
      if (n < 1 || n > days) continue;
      var date = D.iso(new Date(first.getFullYear(), first.getMonth(), n));
      var events = on(date);
      var b = D.el('button', 'cal__day' + (date === today ? ' is-today' : ''));
      b.type = 'button';
      b.setAttribute('data-date', date);
      b.setAttribute('aria-pressed', date === picked);
      b.setAttribute('aria-label', D.dayText(date) + ', ' + D.dayName(date) + (events.length ? '. ' + events.map(function (e) { return e.time + ' ' + label(e); }).join('. ') : ''));
      b.tabIndex = date === picked || (n === 1 && picked.slice(0, 7) !== date.slice(0, 7)) ? 0 : -1;
      b.appendChild(D.el('span', 'cal__n', String(n)));
      events.slice(0, 2).forEach(function (e) { b.appendChild(D.el('span', 'cal__e cal__e--' + e.kind, e.time)); });
      if (events.length > 2) b.appendChild(D.el('span', 'cal__more', 'ещё ' + (events.length - 2)));
      cell.appendChild(b);
    }
    drawDay();
  }

  function drawDay() {
    var name = D.dayName(picked);
    dayTitle.textContent = name.charAt(0).toUpperCase() + name.slice(1) + ', ' + D.dayText(picked);
    dayList.textContent = '';
    on(picked).forEach(function (e) {
      var item = D.el('li', 'event event--' + e.kind);
      item.appendChild(D.el('b', '', e.time));
      var text = item.appendChild(D.el('div', ''));
      text.appendChild(D.el('span', '', label(e)));
      text.appendChild(D.el('small', '', 'Ведёт: ' + e.lead.toLowerCase()));
      if (e.kind !== 'okno') text.appendChild(D.el('span', 'todo', '[Ссылка на видеосвязь]'));
      var off = item.appendChild(D.el('button', 'quiet', e.kind === 'okno' ? 'Убрать' : 'Отменить'));
      off.type = 'button';
      off.addEventListener('click', function () {
        D.change(function (state) {
          state.events = state.events.filter(function (x) { return x.id !== e.id; });
          if (e.kind !== 'sozvon') return;
          state.threads.forEach(function (t) { // человек узнаёт об отмене в переписке
            if (t.name === e.who) D.say(t.id, 'team', 'Созвон отменён: ' + D.dayText(e.date) + ', ' + e.time + '.');
          });
        });
        dayTitle.focus();
      });
      dayList.appendChild(item);
    });
    if (!dayList.children.length) dayList.appendChild(D.el('li', 'day__empty', 'Ничего не назначено.'));
  }

  function move(months) {
    first = new Date(first.getFullYear(), first.getMonth() + months, 1);
    draw();
  }

  body.addEventListener('click', function (event) {
    var b = event.target.closest('[data-date]');
    if (b) pick(b.getAttribute('data-date'), true);
  });
  // Стрелки на клавиатуре: день и неделя
  body.addEventListener('keydown', function (event) {
    var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    var b = event.target.closest('[data-date]');
    if (!step || !b) return;
    event.preventDefault();
    var d = D.parse(b.getAttribute('data-date'));
    d.setDate(d.getDate() + step);
    pick(D.iso(d), true);
  });
  root.querySelector('[data-prev]').addEventListener('click', function () { move(-1); });
  root.querySelector('[data-next]').addEventListener('click', function () { move(1); });
  root.querySelector('[data-today]').addEventListener('click', function () { pick(today); });

  function kind() { return form.querySelector('input[name="kind"]:checked').value; }
  form.addEventListener('change', function (event) {
    whoField.hidden = kind() !== 'sozvon';
    if (event.target.name === 'date' && event.target.value) pick(event.target.value);
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var f = form.elements;
    if (!f.date.value || !f.time.value) return;
    var e = { id: D.id(), kind: kind(), date: f.date.value, time: f.time.value, lead: f.lead.value };
    if (e.kind === 'zanyatie') e.who = 'Группа';
    if (e.kind === 'sozvon') e.who = D.thread(f.who.value).name;
    D.change(function (state) {
      state.events.push(e);
      if (e.kind === 'sozvon') D.say(f.who.value, 'team', 'Назначен созвон: ' + D.dayName(e.date) + ', ' + D.dayText(e.date) + ', ' + e.time + ' по Дублину.');
    });
    form.querySelector('[role="status"]').textContent = 'Добавлено: ' + D.dayText(e.date) + ', ' + e.time + '. ' + label(e) + '.';
  });

  D.on(function (state) {
    var keep = form.elements.who.value;
    form.elements.who.textContent = '';
    state.threads.forEach(function (t) { form.elements.who.appendChild(D.el('option', '', t.name)).value = t.id; });
    if (keep) form.elements.who.value = keep;
    draw();
  });
  form.elements.date.value = picked;
})();
