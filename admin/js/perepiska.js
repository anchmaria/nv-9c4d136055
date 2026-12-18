// Переписка (soobshcheniya.html) и обращения (podderzhka.html): слева люди, справа разговор.
// Какие разговоры показать — data-threads="kabinet" или "vopros problema". Данные — ../site/js/demo-svyaz.js.
(function () {
  var D = window.NavaraDemo;
  var root = document.querySelector('[data-threads]');
  if (!D || !root) return;
  var kinds = root.getAttribute('data-threads').split(' ');
  var STATUS = { new: 'Новое', work: 'В работе', done: 'Решено' };
  var list = root.querySelector('.queue');
  var log = root.querySelector('.chat__log');
  var title = root.querySelector('.talk__name');
  var from = root.querySelector('.talk__from');
  var form = root.querySelector('[data-reply]');
  var call = root.querySelector('[data-call]');
  var status = root.querySelector('[data-status]');
  var filter = root.querySelector('[data-filter]');
  var empty = root.querySelector('.talk__empty');
  var talk = root.querySelector('.talk__body');
  var current = null;

  function visible() {
    var only = filter ? filter.querySelector('input:checked').value : '';
    return D.get().threads.filter(function (t) {
      return kinds.indexOf(t.kind) >= 0 && (!only || t.kind === only);
    });
  }

  function draw() {
    var threads = visible();
    if (!threads.some(function (t) { return t.id === current; })) current = threads.length ? threads[0].id : null;
    var focused = list.contains(document.activeElement);
    list.textContent = '';
    threads.forEach(function (t) {
      var last = t.messages[t.messages.length - 1];
      var b = D.el('button', 'queue__item');
      b.type = 'button';
      if (t.id === current) b.setAttribute('aria-current', 'true');
      b.appendChild(D.el('b', '', t.name));
      b.appendChild(D.el('small', '', t.status ? STATUS[t.status] : (last.by === 'person' ? 'Ждёт ответа' : 'Отвечено')));
      b.appendChild(D.el('span', '', last.text));
      b.addEventListener('click', function () { current = t.id; draw(); });
      list.appendChild(D.el('li')).appendChild(b);
      if (focused && t.id === current) b.focus();
    });
    talk.hidden = !current;
    empty.hidden = !!current;
    if (!current) return;
    var t = D.thread(current);
    title.textContent = t.name;
    from.textContent = t.from;
    if (status) status.value = t.status;
    D.renderMessages(log, current, 'team');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var text = form.elements.text.value.trim();
    if (!text) return;
    D.change(function () {
      D.say(current, 'team', text);
      if (D.thread(current).status === 'new') D.thread(current).status = 'work';
    });
    form.elements.text.value = '';
  });

  if (status) status.addEventListener('change', function () {
    D.change(function () { D.thread(current).status = status.value; });
  });
  if (filter) filter.addEventListener('change', draw);

  // Созвон прямо из переписки: встаёт в календарь и появляется в кабинете ученика
  if (call) {
    call.elements.date.value = D.plus(1);
    call.addEventListener('submit', function (event) {
      event.preventDefault();
      var date = call.elements.date.value, time = call.elements.time.value;
      if (!date || !time) return;
      D.change(function (state) {
        state.events.push({ id: D.id(), kind: 'sozvon', date: date, time: time, who: D.thread(current).name, lead: call.elements.lead.value });
        D.say(current, 'team', 'Назначен созвон: ' + D.dayName(date) + ', ' + D.dayText(date) + ', ' + time + ' по Дублину.');
      });
      call.closest('details').open = false;
    });
  }

  D.on(draw);
})();
