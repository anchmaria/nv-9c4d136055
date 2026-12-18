// Роли: что видит каждая, «Посмотреть как», команда и приглашения.
// Это макет и просмотр, а не защита: настоящие права проверяет сервер (docs/dostup.md).
(function () {
  var SECTIONS = [
    ['kalendar', 'Календарь'], ['soobshcheniya', 'Переписка'], ['podderzhka', 'Поддержка'], ['materialy', 'Материалы'],
    ['analitika', 'Аналитика'], ['reklama', 'Реклама'], ['crm', 'CRM'], ['dostup', 'Доступ']
  ];
  var ROLES = {
    admin: { name: 'Администратор', sees: SECTIONS.map(function (s) { return s[0]; }) },
    kurator: { name: 'Куратор', sees: ['kalendar', 'soobshcheniya', 'podderzhka', 'materialy', 'analitika', 'crm'] },
    instruktor: { name: 'Инструктор', sees: ['kalendar', 'soobshcheniya', 'materialy'] },
    reklama: { name: 'Помощник по рекламе', sees: ['analitika', 'reklama'] }
  };

  var side = document.querySelector('.side');
  var links = Array.prototype.slice.call(side.querySelectorAll('a[data-section]'));
  var select = side.querySelector('select');
  var main = document.querySelector('main');
  var here = document.body.getAttribute('data-section');
  var role = new URLSearchParams(location.search).get('rol');
  if (!ROLES[role]) role = 'admin';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function allowed(section) { return ROLES[role].sees.indexOf(section) >= 0; }

  // Закрытый раздел: вместо содержимого — короткое объяснение
  var closed = el('section', 'section closed');
  closed.hidden = true;
  main.parentNode.insertBefore(closed, main);

  function show() {
    select.value = role;
    links.forEach(function (a) {
      var s = a.getAttribute('data-section');
      a.hidden = s !== 'obzor' && !allowed(s);
      a.search = role === 'admin' ? '' : '?rol=' + role; // роль переходит вместе со ссылкой, нигде не хранится
    });
    var no = here !== 'obzor' && !allowed(here);
    main.hidden = no;
    closed.hidden = !no;
    closed.textContent = '';
    if (no) closed.appendChild(el('p', 'narrow', 'Роль «' + ROLES[role].name + '» этот раздел не видит.'));
    // На «Обзоре» остаются только папки, которые роль видит
    if (here === 'obzor') {
      document.querySelectorAll('[data-folder]').forEach(function (f) { f.hidden = !allowed(f.id.replace('papka-', '')); });
    }
  }

  select.addEventListener('change', function () {
    role = select.value;
    var url = new URL(location.href);
    if (role === 'admin') url.searchParams.delete('rol'); else url.searchParams.set('rol', role);
    try { history.replaceState(history.state, '', url.href); } catch (e) { /* страница открыта как файл */ }
    show();
  });
  show();

  // На телефоне меню — полоса: текущий раздел сразу на виду
  var now = side.querySelector('[aria-current]');
  side.scrollLeft = now.offsetLeft - (side.clientWidth - now.offsetWidth) / 2;

  /* ---------- Таблица ролей (dostup.html) ---------- */
  var table = document.querySelector('[data-roles]');
  if (table) {
    var keys = Object.keys(ROLES);
    var head = table.createTHead().insertRow();
    head.appendChild(el('th', '', 'Раздел')).scope = 'col';
    keys.forEach(function (k) { head.appendChild(el('th', '', ROLES[k].name)).scope = 'col'; });
    var body = table.createTBody();
    SECTIONS.forEach(function (s) {
      var row = body.insertRow();
      row.appendChild(el('th', '', s[1])).scope = 'row';
      keys.forEach(function (k) {
        var box = el('input');
        box.type = 'checkbox';
        box.checked = ROLES[k].sees.indexOf(s[0]) >= 0;
        box.disabled = k === 'admin'; // администратор видит всё: иначе можно закрыть доступ самому себе
        box.setAttribute('aria-label', ROLES[k].name + ': ' + s[1]);
        box.addEventListener('change', function () {
          ROLES[k].sees = ROLES[k].sees.filter(function (x) { return x !== s[0]; });
          if (box.checked) ROLES[k].sees.push(s[0]);
          show();
        });
        row.insertCell().appendChild(box);
      });
    });
  }

  /* ---------- Команда и приглашения (dostup.html) ---------- */
  var form = document.querySelector('[data-invite]');
  var team = document.querySelector('[data-team]');
  if (!form) return;

  function roleSelect(value, name) {
    var s = el('select');
    Object.keys(ROLES).forEach(function (k) { s.appendChild(el('option', '', ROLES[k].name)).value = k; });
    s.value = value;
    s.setAttribute('aria-label', 'Роль: ' + name);
    return s;
  }

  function addMember(name, value, status) {
    var item = el('li', 'member');
    var who = item.appendChild(el('div', 'member__who'));
    who.appendChild(el('b', name.charAt(0) === '[' ? 'todo' : '', name));
    var state = who.appendChild(el('small', '', status));
    item.appendChild(roleSelect(value, name));
    var off = item.appendChild(el('button', 'quiet', 'Закрыть доступ'));
    off.type = 'button';
    off.addEventListener('click', function () {
      var shut = item.classList.toggle('is-closed');
      state.textContent = shut ? 'Доступ закрыт' : status;
      off.textContent = shut ? 'Вернуть доступ' : 'Закрыть доступ';
    });
    team.appendChild(item);
  }

  addMember('[Администратор: имя]', 'admin', 'Полный доступ');
  addMember('[Инструктор: имя]', 'instruktor', 'Приглашение не создано');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var name = form.elements.name.value.trim();
    if (!name) return;
    addMember(name, form.elements.role.value, 'Ждёт первого входа');
    form.querySelector('[role="status"]').textContent = name + ': приглашение добавлено в список. Одноразовый пароль появится здесь, когда подключим вход.';
    form.reset();
  });
})();
