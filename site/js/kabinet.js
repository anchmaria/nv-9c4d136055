// Кабинет ученика: переписка, бронь созвона и файлы от преподавателя — макет (js/demo-svyaz.js).
(function () {
  var D = window.NavaraDemo;
  var ME = 'anna'; // вымышленный ученик, чтобы показать вид
  if (!D) return;

  /* Переписка */
  var chat = document.querySelector('[data-my-chat]');
  var log = chat.querySelector('.chat__log');
  chat.querySelector('form').addEventListener('submit', function (event) {
    event.preventDefault();
    var field = event.target.elements.text;
    var text = field.value.trim();
    if (!text) return;
    D.change(function () { D.say(ME, 'person', text); });
    field.value = '';
  });

  /* Бронь созвона */
  var slots = document.querySelector('[data-my-slots]');
  var mine = document.querySelector('[data-my-call]');

  function myName() { return D.thread(ME).name; }
  function when(e) { return D.dayName(e.date) + ', ' + D.dayText(e.date) + ', ' + e.time; }

  function book(eventId) {
    D.change(function (state) {
      state.events.forEach(function (e) {
        if (e.id !== eventId || e.kind !== 'okno') return;
        e.kind = 'sozvon';
        e.who = myName();
        e.open = true; // было свободным временем: после отмены снова станет им
        D.say(ME, 'person', 'Бронь созвона: ' + when(e));
      });
    });
    var off = mine.querySelector('button');
    if (off) off.focus();
  }

  function cancel(eventId) {
    D.change(function (state) {
      state.events = state.events.filter(function (e) {
        if (e.id !== eventId) return true;
        D.say(ME, 'person', 'Отмена созвона: ' + when(e));
        e.kind = 'okno';
        delete e.who;
        return !!e.open;
      });
    });
  }

  function drawCalls(state) {
    var today = D.plus(0);
    var calls = state.events.filter(function (e) { return e.kind === 'sozvon' && e.who === myName() && e.date >= today; }).sort(D.byTime);
    var free = state.events.filter(function (e) { return e.kind === 'okno' && e.date >= today; }).sort(D.byTime);

    mine.textContent = '';
    calls.forEach(function (e) {
      var row = D.el('div', 'call');
      row.appendChild(D.el('p', 'call__when', when(e)));
      row.appendChild(D.el('p', '', 'По Дублину. Разговор ведёт ' + e.lead.toLowerCase() + '.'));
      row.appendChild(D.el('p', '')).appendChild(D.el('span', 'todo', '[Ссылка на видеосвязь]'));
      var off = D.el('button', 'quiet', 'Отменить');
      off.type = 'button';
      off.addEventListener('click', function () { cancel(e.id); });
      row.appendChild(off);
      mine.appendChild(row);
    });

    slots.textContent = '';
    free.slice(0, 5).forEach(function (e) {
      var item = D.el('li', '');
      var b = D.el('button', 'slot');
      b.type = 'button';
      b.appendChild(D.el('span', '', D.dayName(e.date) + ', ' + D.dayText(e.date)));
      b.appendChild(D.el('b', '', e.time));
      b.addEventListener('click', function () { book(e.id); });
      item.appendChild(b);
      slots.appendChild(item);
    });
    if (!free.length) slots.appendChild(D.el('li', '', 'Свободного времени пока нет. Напишите в переписку, подберём.'));
  }

  /* Файлы от преподавателя */
  var files = document.querySelector('[data-my-files]');
  function drawFiles(state) {
    files.textContent = '';
    state.files.filter(function (f) { return f.access === 'all'; }).forEach(function (f) {
      var item = D.el('li', '');
      item.appendChild(D.el('span', '', f.name));
      item.appendChild(D.el('small', '', f.size));
      files.appendChild(item);
    });
    if (!files.children.length) files.appendChild(D.el('li', '', 'Пока ничего нет.'));
  }

  D.on(function (state) {
    D.renderMessages(log, ME, 'person');
    drawCalls(state);
    drawFiles(state);
  });
})();
