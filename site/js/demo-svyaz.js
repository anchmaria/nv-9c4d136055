// Связь кабинета, панели управления и страницы «Поддержка» — макет, пока нет сервера.
// Вкладки, открытые рядом, видят одно и то же: сообщение или бронь из кабинета сразу появляется в панели.
// Ничего не сохраняется и никуда не отправляется: всё живёт в памяти вкладок и пропадает, когда их закрыли.
// Люди и сообщения ниже вымышленные. Когда появится сервер, change() станет запросом к нему (docs/dostup.md).
(function () {
  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var DAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var KINDS = { zanyatie: 'Занятие', sozvon: 'Созвон', okno: 'Свободное время' };
  var listeners = [];
  var count = 0;

  function two(n) { return (n < 10 ? '0' : '') + n; }
  // Дата — строка «2026-12-19», время — «15:00» по Дублину: часовой пояс компьютера ничего не сдвигает
  function iso(date) { return date.getFullYear() + '-' + two(date.getMonth() + 1) + '-' + two(date.getDate()); }
  function parse(text) { var p = text.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function plus(days) { var d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)); }
  function nextSaturday() { return plus((6 - new Date().getDay() + 7) % 7 || 7); }
  function now() { var d = new Date(); return two(d.getHours()) + ':' + two(d.getMinutes()); }
  function dayName(text) { return DAYS[parse(text).getDay()]; }
  function dayText(text) { var d = parse(text); return d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function id() { count += 1; return 'n' + Date.now().toString(36) + count; }

  var state = {
    rev: 0,
    events: [
      { id: 'e1', kind: 'zanyatie', date: nextSaturday(), time: '15:00', who: 'Группа', lead: 'Инструктор' },
      { id: 'e2', kind: 'okno', date: plus(2), time: '18:00', lead: 'Куратор' },
      { id: 'e3', kind: 'okno', date: plus(3), time: '12:00', lead: 'Куратор' },
      { id: 'e4', kind: 'okno', date: plus(5), time: '18:30', lead: 'Инструктор' },
      { id: 'e5', kind: 'sozvon', date: plus(1), time: '19:00', who: 'Пётр Образцов', lead: 'Куратор' }
    ],
    threads: [
      { id: 'anna', kind: 'kabinet', name: 'Анна Примерова', from: 'Кабинет ученика', messages: [
        { by: 'person', text: 'Можно выбрать время созвона вечером?', at: '10:12' },
        { by: 'team', text: 'Да, свободное время видно в кабинете, в папке «Расписание».', at: '10:40' }] },
      { id: 'ivan', kind: 'kabinet', name: 'Иван Пробный', from: 'Кабинет ученика', messages: [
        { by: 'person', text: 'Где будет ссылка на занятие?', at: '09:05' }] },
      { id: 'petr', kind: 'vopros', name: 'Пётр Образцов', from: 'Вопрос с сайта, Telegram', status: 'new', messages: [
        { by: 'person', text: 'Что подготовить к первому занятию?', at: '18:20' }] },
      { id: 'olga', kind: 'problema', name: 'Ольга Тестова', from: 'Проблема на сайте, e-mail', status: 'work', messages: [
        { by: 'person', text: 'На телефоне не открывается карта центров.', at: '12:31' },
        { by: 'team', text: 'Спасибо, проверяем. Напишем, когда исправим.', at: '12:50' }] }
    ],
    files: [
      { id: 'f1', folder: 'zanyatiya', name: 'primer-raspisanie.pdf', size: 'пример', access: 'all' },
      { id: 'f2', folder: 'komanda', name: 'primer-plan-zanyatiya.pdf', size: 'пример', access: 'team' }
    ]
  };

  var channel = null;
  try { channel = new BroadcastChannel('navara-demo'); } catch (e) { /* старый браузер: вкладки просто не видят друг друга */ }

  function notify() { listeners.forEach(function (fn) { fn(state); }); }

  if (channel) {
    channel.onmessage = function (event) {
      var data = event.data || {};
      if (data.hello) {
        if (state.rev) channel.postMessage({ state: state });
      } else if (data.state && data.state.rev > state.rev) {
        state = data.state;
        notify();
      }
    };
    channel.postMessage({ hello: true });
  }

  function change(fn) {
    fn(state);
    state.rev += 1;
    if (channel) channel.postMessage({ state: state });
    notify();
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function thread(threadId) {
    return state.threads.filter(function (t) { return t.id === threadId; })[0];
  }

  // side — с чьей стороны смотрим: 'person' (кабинет) или 'team' (панель)
  function renderMessages(box, threadId, side) {
    box.textContent = '';
    thread(threadId).messages.forEach(function (m) {
      var mine = m.by === side;
      var item = el('li', 'msg' + (mine ? ' msg--mine' : ''));
      item.appendChild(el('span', 'sr-only', mine ? 'Вы:' : (side === 'team' ? 'Ученик:' : 'Школа:')));
      item.appendChild(el('span', 'msg__text', m.text));
      item.appendChild(el('span', 'msg__at', m.at));
      box.appendChild(item);
    });
    box.scrollTop = box.scrollHeight;
  }

  function say(threadId, by, text) {
    thread(threadId).messages.push({ by: by, text: text, at: now() });
  }

  function byTime(a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }

  window.NavaraDemo = {
    KINDS: KINDS,
    get: function () { return state; },
    on: function (fn) { listeners.push(fn); fn(state); },
    change: change,
    thread: thread,
    say: say,
    renderMessages: renderMessages,
    el: el, id: id, iso: iso, parse: parse, plus: plus, now: now, byTime: byTime,
    dayText: dayText, dayName: dayName
  };
})();
